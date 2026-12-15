import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Mail } from 'lucide-react';
import { getErrorMessage, getMessages, updateMessageStatus } from '../services/api';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    try {
      setMessages(await getMessages());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getMessages()
      .then((rows) => {
        if (active) setMessages(rows);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const changeStatus = async (id, status) => {
    try {
      await updateMessageStatus(id, status);
      toast.success(`Marked as ${status}.`);
      await loadMessages();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Contact Messages</h1>
        <p className="text-sm admin-muted">
          Inquiries submitted through the public Contact Us page.
        </p>
      </div>

      {loading ? (
        <div className="admin-card p-8 text-center text-sm admin-muted">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-2 p-12 text-center">
          <Mail className="h-8 w-8 admin-muted" aria-hidden="true" />
          <p className="font-bold">No contact messages yet</p>
          <p className="text-sm admin-muted">Messages from the public website will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {messages.map((m) => (
            <article key={m.message_id} className="admin-card p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold">{m.subject}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        m.status === 'Resolved'
                          ? 'bg-emerald-500/15 text-[#16A34A]'
                          : m.status === 'Read'
                            ? 'bg-sky-500/15 text-sky-600'
                            : 'bg-amber-500/15 text-[#F59E0B]'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs admin-muted">
                    From <strong>{m.name}</strong> ({m.email}) ·{' '}
                    {new Date(m.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {m.status !== 'Read' && (
                    <button
                      type="button"
                      onClick={() => changeStatus(m.message_id, 'Read')}
                      className="min-h-[36px] rounded-lg border admin-border px-3 text-xs font-semibold"
                    >
                      Mark Read
                    </button>
                  )}
                  {m.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => changeStatus(m.message_id, 'Resolved')}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#12674E] px-3 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Resolve</span>
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap rounded-xl admin-surface-alt p-4 text-sm">
                {m.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
