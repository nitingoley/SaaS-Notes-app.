import { useState, useEffect } from 'react';
import api from "../utils/api";
import NoteCard from '../components/NoteCard';
import Navbar from '../components/Navbar';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [plan, setPlan] = useState('free');

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes');
      setNotes(res.data);

      // determine plan from number of notes
      if (res.data.length >= 3) setPlan('free');
      else setPlan('free');
    } catch (err) {
      console.log(err);
    }
  };

  const fetchTenantPlan = async () => {
    try {
      const tenantSlug = localStorage.getItem('tenantSlug');
      const res = await api.get(`/tenants/${tenantSlug}`);
      setPlan(res.data.plan);
    } catch (err) {
      console.log(err);
    }
  };

  const createNote = async () => {
    try {
      await api.post('/notes', { title, content });
      setTitle('');
      setContent('');
      fetchNotes();
    } catch (err) {
      alert(err.response.data);
    }
  };

  const deleteNote = async (id) => {
    await api.delete(`/notes/${id}`);
    fetchNotes();
  };

  const upgradeTenant = async () => {
    try {
      const tenantSlug = localStorage.getItem('tenantSlug');
      await api.post(`/tenants/${tenantSlug}/upgrade`);
      setPlan('pro');
      alert('Upgraded to Pro!');
    } catch (err) {
      alert(err.response.data);
    }
  };

  useEffect(() => {
    fetchNotes();
    fetchTenantPlan();
  }, []);

  return (
    <div>
      <Navbar />
      <div style={{ maxWidth: 600, margin: 'auto' }}>
        <h2>Notes</h2>

        {plan === 'free' && notes.length >= 3 && (
          <button onClick={upgradeTenant}>Upgrade to Pro</button>
        )}

        <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <input placeholder="Content" value={content} onChange={e => setContent(e.target.value)} />
        <button onClick={createNote}>Add Note</button>

        <div>
          {notes.map(note => (
            <NoteCard key={note._id} note={note} onDelete={deleteNote} />
          ))}
        </div>
      </div>
    </div>
  );
}
