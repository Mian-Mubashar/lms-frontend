import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { FiEdit3, FiCopy, FiSend, FiCheckCircle } from 'react-icons/fi';

const AUDIENCE_LABELS = {
  all_users: 'All users',
  students: 'Students',
  teachers: 'Teachers'
};

const AIAdminAnnouncements = () => {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('all_users');
  const [tone, setTone] = useState('professional');
  const [context, setContext] = useState('');
  const [channel, setChannel] = useState('in-app');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftBlurb, setDraftBlurb] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const generate = async () => {
    if (!topic.trim()) {
      toast.error('Enter a topic (e.g. maintenance Saturday 2am)');
      return;
    }
    setLoading(true);
    setSentMessage('');
    try {
      const { data } = await api.post('/ai/admin/announcement-draft', {
        topic: topic.trim(),
        audience,
        tone,
        context,
        channel
      });
      setResult(data);
      setDraftTitle(data.title || '');
      setDraftBody(data.body || '');
      setDraftBlurb(data.shortBlurb || '');
      toast.success('Announcement draft ready!');
    } catch (e) {
      const msg =
        e.response?.data?.error || e.response?.data?.message || 'Could not draft announcement';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async () => {
    if (!draftTitle.trim() || !draftBody.trim()) {
      toast.error('Title and body are required to send');
      return;
    }

    setSending(true);
    try {
      const { data } = await api.post('/notifications/broadcast', {
        title: draftTitle.trim(),
        message: draftBody.trim(),
        audience,
        type: tone === 'urgent' ? 'warning' : 'info'
      });
      const feedback = data.message || `Notification sent to ${AUDIENCE_LABELS[audience] || 'users'}`;
      setSentMessage(feedback);
      toast.success(feedback);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error('Copy failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="card bg-gradient-to-r from-indigo-900 to-slate-900 text-white border border-indigo-700/30">
        <div className="flex items-center gap-3 mb-2">
          <FiEdit3 className="w-6 h-6 shrink-0" />
          <h1 className="text-2xl sm:text-3xl font-bold">AI Announcement Studio</h1>
        </div>
        <p className="text-indigo-100 text-sm sm:text-base max-w-3xl">
          Maintenance windows, policy updates, events — pick audience and tone, then get a clear draft to edit and send.
        </p>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Topic *</label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="input-field"
            placeholder="e.g. Scheduled maintenance — Dec 14, 2:00–4:00 AM"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Audience</label>
            <select value={audience} onChange={(e) => setAudience(e.target.value)} className="input-field">
              <option value="all_users">All users</option>
              <option value="students">Students</option>
              <option value="teachers">Teachers</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tone</label>
            <select value={tone} onChange={(e) => setTone(e.target.value)} className="input-field">
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Channel hint</label>
          <select value={channel} onChange={(e) => setChannel(e.target.value)} className="input-field">
            <option value="in-app">In-app banner / notice</option>
            <option value="email">Email</option>
            <option value="sms">SMS / short push</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Extra context (optional)</label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={3}
            className="input-field"
            placeholder="Links, exact times, support contact, …"
          />
        </div>
        <button type="button" onClick={generate} disabled={loading} className="btn-primary disabled:opacity-50">
          {loading ? 'Drafting…' : 'Generate draft'}
        </button>
      </div>

      {result ? (
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Review, Edit & Send ({AUDIENCE_LABELS[audience] || 'All users'})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copy(`${draftTitle}\n\n${draftBody}\n\n—\n${draftBlurb}`, 'Full draft')}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-primary-600 dark:text-primary-400 hover:bg-gray-50 dark:hover:bg-gray-700 inline-flex items-center gap-1.5"
              >
                <FiCopy className="w-4 h-4" /> Copy all
              </button>
              <button
                type="button"
                onClick={handleSendNotification}
                disabled={sending || Boolean(sentMessage)}
                className="btn-primary inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                {sentMessage ? (
                  <>
                    <FiCheckCircle className="w-4 h-4" />
                    Sent
                  </>
                ) : (
                  <>
                    <FiSend className="w-4 h-4" />
                    {sending ? 'Sending...' : `Send to ${AUDIENCE_LABELS[audience] || 'Users'}`}
                  </>
                )}
              </button>
            </div>
          </div>

          {sentMessage && (
            <div className="rounded-lg border border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-900/20 px-4 py-2.5 text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
              <FiCheckCircle className="w-4 h-4 shrink-0" />
              <span>{sentMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Title</label>
            <input
              value={draftTitle}
              onChange={(e) => {
                setDraftTitle(e.target.value);
                setSentMessage('');
              }}
              className="input-field font-semibold"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Body</span>
              <button type="button" onClick={() => copy(draftBody, 'Body')} className="text-xs text-primary-600">
                Copy
              </button>
            </div>
            <textarea
              value={draftBody}
              onChange={(e) => {
                setDraftBody(e.target.value);
                setSentMessage('');
              }}
              rows={6}
              className="input-field leading-relaxed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Short blurb (SMS / preview)</span>
              <button type="button" onClick={() => copy(draftBlurb, 'Blurb')} className="text-xs text-primary-600">
                Copy
              </button>
            </div>
            <input
              value={draftBlurb}
              onChange={(e) => setDraftBlurb(e.target.value)}
              className="input-field text-sm"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AIAdminAnnouncements;
