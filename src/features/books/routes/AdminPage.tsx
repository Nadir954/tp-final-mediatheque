import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/shared/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/shared/ui/Dialog";
import { Panel } from "@/shared/ui/Feedback";
import { BookForm } from "../components/BookForm";

export default function AdminPage() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return <Panel title="Administration">
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="w-fit">Nouveau livre</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle className="text-2xl font-semibold">Nouveau livre</DialogTitle>
        <DialogDescription className="my-3 text-sm text-muted-foreground">
          Renseignez la fiche du livre à ajouter au catalogue.
        </DialogDescription>
        <BookForm onCreated={(book) => {
          setOpen(false);
          void navigate(`/catalogue/${encodeURIComponent(book.id)}`);
        }} />
      </DialogContent>
    </Dialog>
  </Panel>;
}

