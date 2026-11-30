//* custom hook fr todo tasks
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { fetchAirtableData, postDataToAirtable, editDataInAirtable, deleteDataFromAirtable } from '../services/service';
import { useAuth } from '../context/AuthContext';

export default function useTodos() {
  const { userRecordId, netlifyUser, login } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  //& netlifyUser is null until id has loaded (& aft logout): reading .email off it crashed todo page
  const userEmail = netlifyUser?.email;

  const refresh = useCallback(async () => {
    if (!userRecordId) { login(); return; }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAirtableData(userRecordId, userEmail);
      const formatted = data.map(r => ({ id: r.id, ...r.fields }));
      setTasks(formatted);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [userRecordId, userEmail, login]);

  useEffect(() => {
    if (userRecordId) {
      refresh();
    } else {
      //~ logged out: don't leave prev user's tasks on screen
      setTasks([]);
    }
  }, [userRecordId, refresh]);

  //& run mutation, surface failures as toast (used to be unhandled rejections), then re-sync list
  const mutate = async (action) => {
    try {
      await action();
    } catch (err) {
      console.error('[todo] update failed:', err);
      toast.error('Failed to update tasks. Please try again.');
    }
    refresh();
  };

  const addTask = (newRecord) => mutate(() => postDataToAirtable(userRecordId, newRecord));

  const editTask = (id, fields) => mutate(() => editDataInAirtable(id, fields));

  const deleteTask = (id) => mutate(() => deleteDataFromAirtable(id));

  const archiveTasks = (ids) => mutate(() => Promise.all(ids.map(id => deleteDataFromAirtable(id))));

  return { tasks, loading, error, addTask, editTask, deleteTask, archiveTasks };
}
