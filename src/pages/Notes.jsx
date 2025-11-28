import { useState, useEffect } from "react";
import clsx from "clsx";
import { supabase } from "../supabase/supabase";

const Notes = () => {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [edit, setEdit] = useState(null);

  const fetchNotes = async () => {
    const { data, error } = await supabase.from("NOTES").select("*");
    if (error) {
      console.error("Error fetching notes:", error);
      return;
    }

    setNotes(data);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const AddNote = async () => {
    const newNote = {
      title: title.trim(),
      body: body.trim(),
      id: Date.now(),
    };

   

    if (title !== "" && body !== "") {
      if (editMode && edit !== null) {
        const {error} = await supabase.from("NOTES").update([{title:title.trim(), body:body.trim()}]).eq("id", edit);
        const message = document.createElement('p');
        message.classList.add('text-white', 'font-bold', 'mb-4', 'absolute', 'bottom-0', 'right-0', 'p-4', 'bg-green-500', 'rounded-lg');
        message.textContent = "Note updated successfully.";
        document.body.appendChild(message);

        const updateNote = {
          title: title.trim(),
          body: body.trim(),
          id: edit,
        }

        setTimeout(() => {
          document.body.removeChild(message);
        }, 3000);
        setEdit(false);
        setOpen(false)
        if (error) {
          const message = document.createElement('p');
          message.textContent = "Error updating note.";
          document.body.appendChild(message);

          console.error("Error updating note:", error);
          return;
        }

        setNotes(notes.map((note)=>note.id === edit ? {...note, updateNote} : note));
      } else {
         const { error } = await supabase
         .from("NOTES")
         .insert([{ title, body }])
         .select("title", "body");
       if (error) {
         console.error("Error adding note:", error);
         return;
       }
       setNotes([...notes, newNote]);
       setTitle("");
       setBody("");
      
       setOpen(false);
      }
    }

   
  };

  const deleteNote = async (id) => {
    const { error } = await supabase.from("NOTES").delete().eq("id", id);
    fetchNotes();
    if (error) {
      console.error("Error deleting note:", error);
      return;
    }
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setBody(note.body);
    setEditMode(true);
    setEdit(note.id);
    setOpen(true);
  }


  return (
    <div>
      <div className="flex justify-between pt-5">
        <h1 className="font-bold text-2xl ml-5">Notes</h1>
        <button
          onClick={() => {
            setOpen(!open);
            setEditMode(false);
            setEdit(false);
            setTitle("");
            setBody("");
          }}
          className="mr-10 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
        >
          Add Note
        </button>
      </div>
      <div
        className={clsx(
          " bg-blue-300 z-50 py-5 px-9 rounded-2xl flex flex-col  gap-10 max-lg:w-full  max-lg:pl-5 w-1/2 mt-30 max-lg:mt-50 max-md:mt-30 absolute inset-0 max-lg:h-1/3 max-md:h-1/2 h-1/2 my-auto mx-auto ",
          open ? "block opacity-100" : "hidden opacity-0"
        )}
      >
        <input
          type="text"
          placeholder="Title"
          className="py-2 font-bold text-3xl mt-5 rounded-lg wrap-break-word  border focus:outline-none overflow-x-auto text-center"
          value={title}
          onChange={(e) => {setTitle(e.target.value)}}
        />
        <textarea
          type="text"
          placeholder="Write something..."
          className="border rounded-lg pt-3 pl-5 focus:outline-none pb-20"
          value={body}
          onChange={(e) => {setBody(e.target.value)}}
        />
        <div className="flex items-center justify-center gap-5">
          <button
            onClick={() => setOpen(false)}
            className="bg-red-500 hover:bg-red-600 py-2 px-4 text-white rounded-lg font-bold"
          >
            Cancel
          </button>
          <button
            onClick={AddNote}
            className="bg-violet-500 hover:bg-violet-600 py-2 px-6 rounded-lg"
          >
            {editMode ? "Update" : "Save"}
          </button>
        </div>
      </div>

      <div className="pt-7 maxlg:pl-3 max-lg:pr-3 max-md:pl-3 max-md:pr-3 pl-50 pr-50">
        <ol>
          {notes.length === 0 && (
            <p className="text-center font-bold text-xl">No Notes Added Yet</p>
          )}
          {notes.map((note) => (
            <div
              key={note.id}
              className="flex  shadow-xl drop-shadow-black py-4 max-md:py-5 px-5 mb-3 rounded-lg"
            >
              <h2>{note.Title}</h2>
              {note.body > 7 ? (
                <p>{note.Body}</p>
              ) : (
                <div>
                  <h2>{note.title}</h2>
                  <p>{note.body}</p>
                </div>
              )}
              <div className="flex items-center gap-2 flex-1 justify-end">
                <button
                  onClick={()=>handleEdit(note)}
                  className="text-blue-500 underline"
                >
                  Edit
                </button>
                <button onClick={() => deleteNote(note.id)}>Delete</button>
              </div>
            </div>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default Notes;
