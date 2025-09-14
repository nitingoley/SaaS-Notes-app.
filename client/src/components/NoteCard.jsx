import React from 'react';

export default function NoteCard({ note, onDelete }) {
  return (
    <div style={{ border: '1px solid #ccc', padding: 10, marginBottom: 5 }}>
      <h4>{note.title}</h4>
      <p>{note.content}</p>
      <button onClick={() => onDelete(note._id)}>Delete</button>
    </div>
  );
}
