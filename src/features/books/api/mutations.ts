import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowBook, createBook, returnBook } from "./books";
import { bookQueries } from "./queries";

export function useBorrowBook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) => borrowBook(id, userId),
    onSettled: () => client.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
export function useReturnBook(userId: string) {
  const client = useQueryClient();
  const { queryKey } = bookQueries.borrowedBy(userId);
  return useMutation({
    mutationFn: returnBook,
    onMutate: async (id) => {
      await client.cancelQueries({ queryKey });
      const previous = client.getQueryData(queryKey);
      client.setQueryData(queryKey, (books) => books?.filter((book) => book.id !== id));
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) client.setQueryData(queryKey, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
export function useCreateBook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createBook,
    onSuccess: async (book) => {
      client.setQueryData(bookQueries.detail(book.id).queryKey, book);
      await client.invalidateQueries({ queryKey: bookQueries.all() });
    },
  });
}

