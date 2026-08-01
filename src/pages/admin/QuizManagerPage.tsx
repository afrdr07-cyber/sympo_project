import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import Badge from '../../components/ui/badge';
import {
  createQuizEvent,
  deleteQuizEvent,
  generateAiQuestions,
  loadQuizAttemptsForEvent,
  loadQuizEvents,
  loadQuestionsForQuiz,
  createQuizQuestion,
  updateQuizQuestion,
  deleteQuizQuestion,
  updateQuizEvent,
  exportQuizResultsCsv,
} from '../../lib/quizService';
import type { QuizEvent, QuizQuestion, QuizAttempt, QuizQuestionType } from '../../lib/types';

const eventFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3),
  description: z.string().optional(),
  category: z.enum(['technical', 'non-technical', 'quiz', 'aptitude', 'written']),
  assignedTrack: z.enum(['technical', 'non-technical']).optional(),
  timerSeconds: z.preprocess(Number, z.number().min(30)),
  totalQuestions: z.preprocess(Number, z.number().min(1)),
  passingMarks: z.preprocess(Number, z.number().min(0)),
  negativeMark: z.preprocess(Number, z.number().min(0)),
  registrationOpen: z.preprocess((value) => String(value) === 'true', z.boolean()),
  shuffleQuestions: z.preprocess((value) => String(value) === 'true', z.boolean()),
  shuffleOptions: z.preprocess((value) => String(value) === 'true', z.boolean()),
  autoSubmitOnTimeout: z.preprocess((value) => String(value) === 'true', z.boolean()),
});

const questionFormSchema = z.object({
  id: z.string().optional(),
  prompt: z.string().min(3),
  type: z.enum(['mcq', 'true-false', 'fill-in', 'short-answer']),
  options: z.string().optional(),
  answer: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  tags: z.string().optional(),
  marks: z.preprocess(Number, z.number().min(1)),
});

type EventFormValues = z.infer<typeof eventFormSchema>;
type QuestionFormValues = z.infer<typeof questionFormSchema>;

type GeneratorValues = {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
  type: QuizQuestionType;
};

export default function QuizManagerPage() {
  const [events, setEvents] = useState<QuizEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<QuizEvent | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [generator, setGenerator] = useState<GeneratorValues>({ topic: '', difficulty: 'easy', count: 5, type: 'mcq' });

  const {
    register: registerEvent,
    handleSubmit: handleSubmitEvent,
    reset: resetEvent,
    formState: { errors: eventErrors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'quiz',
      assignedTrack: 'technical',
      timerSeconds: 600,
      totalQuestions: 10,
      passingMarks: 50,
      negativeMark: 0,
      registrationOpen: true,
      shuffleQuestions: true,
      shuffleOptions: true,
      autoSubmitOnTimeout: true,
    },
  });

  const {
    register: registerQuestion,
    handleSubmit: handleSubmitQuestion,
    reset: resetQuestion,
    watch: watchQuestion,
    formState: { errors: questionErrors },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      prompt: '',
      type: 'mcq',
      options: '',
      answer: '',
      difficulty: 'easy',
      tags: '',
      marks: 1,
    },
  });

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loadQuizEvents();
      setEvents(data);
    } catch {
      setError('Unable to load quiz events.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadEventDetails = useCallback(async (event: QuizEvent) => {
    setSelectedEvent(event);
    setMessage('');
    setError('');
    try {
      const loadedQuestions = await loadQuestionsForQuiz(event.id!);
      setQuestions(loadedQuestions);
      const loadedAttempts = await loadQuizAttemptsForEvent(event.id!);
      setAttempts(loadedAttempts);
    } catch {
      setError('Unable to load event details.');
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const openNewEvent = () => {
    setSelectedEvent(null);
    resetEvent({
      title: '',
      description: '',
      category: 'quiz',
      assignedTrack: 'technical',
      timerSeconds: 600,
      totalQuestions: 10,
      passingMarks: 50,
      negativeMark: 0,
      registrationOpen: true,
      shuffleQuestions: true,
      shuffleOptions: true,
      autoSubmitOnTimeout: true,
    });
    setQuestions([]);
    setAttempts([]);
  };

  const selectEvent = (event: QuizEvent) => {
    resetEvent({
      id: event.id,
      title: event.title,
      description: event.description ?? '',
      category: event.category,
      assignedTrack: event.assignedTrack ?? 'technical',
      timerSeconds: event.timerSeconds,
      totalQuestions: event.totalQuestions,
      passingMarks: event.passingMarks,
      negativeMark: event.negativeMark,
      registrationOpen: event.registrationOpen ?? true,
      shuffleQuestions: event.shuffleQuestions ?? true,
      shuffleOptions: event.shuffleOptions ?? true,
      autoSubmitOnTimeout: event.autoSubmitOnTimeout ?? true,
    });
    loadEventDetails(event);
  };

  const handleEventSubmit = async (values: EventFormValues) => {
    setError('');
    setMessage('');
    try {
      if (values.id) {
        await updateQuizEvent(values.id, values);
        setMessage('Quiz event updated successfully.');
      } else {
        await createQuizEvent(values as QuizEvent);
        setMessage('Quiz event created successfully.');
      }
      await loadEvents();
      if (values.id) {
        const updatedEvent = await loadQuizEvents().then((list) => list.find((item) => item.id === values.id) ?? null);
        if (updatedEvent) await loadEventDetails(updatedEvent);
      }
    } catch {
      setError('Unable to save quiz event.');
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent?.id) return;
    if (!window.confirm(`Delete quiz event ${selectedEvent.title}? This will also remove questions and attempts.`)) return;
    try {
      await deleteQuizEvent(selectedEvent.id);
      setMessage('Quiz event deleted successfully.');
      setSelectedEvent(null);
      setQuestions([]);
      setAttempts([]);
      resetEvent({
        title: '',
        description: '',
        category: 'quiz',
        assignedTrack: 'technical',
        timerSeconds: 600,
        totalQuestions: 10,
        passingMarks: 50,
        negativeMark: 0,
        registrationOpen: true,
        shuffleQuestions: true,
        shuffleOptions: true,
        autoSubmitOnTimeout: true,
      });
      await loadEvents();
    } catch {
      setError('Unable to delete quiz event.');
    }
  };

  const handleQuestionSubmit = async (values: QuestionFormValues) => {
    if (!selectedEvent?.id) {
      setError('Select a quiz event before adding questions.');
      return;
    }
    setError('');
    setMessage('');
    const questionPayload: QuizQuestion = {
      eventId: selectedEvent.id,
      prompt: values.prompt,
      type: values.type,
      options: values.type === 'mcq' ? values.options?.split('\n').map((option) => option.trim()).filter(Boolean) : values.type === 'true-false' ? ['True', 'False'] : undefined,
      answer: values.answer,
      difficulty: values.difficulty,
      tags: values.tags?.split(',').map((tag) => tag.trim()).filter(Boolean),
      marks: values.marks,
    };
    try {
      if (values.id) {
        await updateQuizQuestion(values.id, questionPayload);
        setMessage('Question updated.');
      } else {
        await createQuizQuestion(questionPayload);
        setMessage('Question added.');
      }
      const refreshed = await loadQuestionsForQuiz(selectedEvent.id);
      setQuestions(refreshed);
      resetQuestion({
        prompt: '',
        type: 'mcq',
        options: '',
        answer: '',
        difficulty: 'easy',
        tags: '',
        marks: 1,
      });
    } catch {
      setError('Unable to save question.');
    }
  };

  const handleEditQuestion = (question: QuizQuestion) => {
    resetQuestion({
      id: question.id,
      prompt: question.prompt,
      type: question.type,
      options: question.options?.join('\n') ?? '',
      answer: question.answer,
      difficulty: question.difficulty ?? 'easy',
      tags: question.tags?.join(', ') ?? '',
      marks: question.marks,
    });
  };

  const handleDeleteQuestion = async (questionId?: string) => {
    if (!questionId || !selectedEvent?.id) return;
    if (!window.confirm('Delete this question?')) return;
    try {
      await deleteQuizQuestion(questionId);
      setMessage('Question removed.');
      setQuestions(await loadQuestionsForQuiz(selectedEvent.id));
    } catch {
      setError('Unable to delete question.');
    }
  };

  const handleGenerateQuestions = async () => {
    if (!selectedEvent?.id) {
      setError('Select a quiz event before generating questions.');
      return;
    }
    setError('');
    setMessage('');
    const generated = generateAiQuestions({
      topic: generator.topic || 'general knowledge',
      difficulty: generator.difficulty,
      count: generator.count,
      type: generator.type,
      eventId: selectedEvent.id,
    });
    try {
      await Promise.all(generated.map((question) => createQuizQuestion(question)));
      setQuestions(await loadQuestionsForQuiz(selectedEvent.id));
      setMessage(`${generated.length} AI-generated questions added to ${selectedEvent.title}.`);
    } catch {
      setError('Unable to add AI-generated questions.');
    }
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedEvent?.id) {
      setError('Select a quiz event before importing questions.');
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setError('');
    setMessage('');
    try {
      const XLSX = await import('xlsx');
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, { defval: '' });
      const imported: QuizQuestion[] = rows.map((row) => ({
        eventId: selectedEvent.id!,
        prompt: row.prompt || row.Prompt || '',
        type: (row.type || row.Type || 'mcq') as QuizQuestionType,
        options: (row.options || row.Options || '').toString().split(';').map((option) => option.trim()).filter(Boolean),
        answer: row.answer || row.Answer || '',
        difficulty: (row.difficulty || row.Difficulty || 'easy') as 'easy' | 'medium' | 'hard',
        tags: (row.tags || row.Tags || '').toString().split(';').map((tag) => tag.trim()).filter(Boolean),
        marks: Number(row.marks || row.Marks || 1),
      }));
      await Promise.all(imported.map((item) => createQuizQuestion(item)));
      setQuestions(await loadQuestionsForQuiz(selectedEvent.id));
      setMessage(`${imported.length} questions imported successfully.`);
    } catch {
      setError('Unable to parse import file. Use CSV or Excel format with headers.');
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  const leaderboard = useMemo(() => {
    return [...attempts]
      .filter((attempt) => attempt.status === 'graded' || attempt.status === 'submitted')
      .sort((a, b) => b.score - a.score || (a.timeTakenSeconds ?? 0) - (b.timeTakenSeconds ?? 0));
  }, [attempts]);

  const liveCount = useMemo(() => attempts.filter((attempt) => attempt.status === 'in-progress').length, [attempts]);
  const submittedCount = useMemo(() => attempts.filter((attempt) => attempt.status !== 'in-progress').length, [attempts]);

  const handleExport = async () => {
    if (!selectedEvent?.id) return;
    try {
      const csv = await exportQuizResultsCsv(selectedEvent.id);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedEvent.title.replace(/\s+/g, '_')}_results.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError('Unable to export results.');
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading quiz engine…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SectionTitle title="Quiz & Technical Event Engine" subtitle="Build quiz events, manage question banks, and monitor live results." />
        <Button onClick={openNewEvent}>Create quiz event</Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Quiz events</h2>
            <Badge variant="default">{events.length}</Badge>
          </div>
          <div className="space-y-3">
            {events.map((event) => (
              <button key={event.id} type="button" onClick={() => selectEvent(event)} className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-sky-400">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{event.title}</p>
                    <p className="text-sm text-slate-500">{event.category} • {event.timerSeconds}s</p>
                  </div>
                  <Badge variant={event.registrationOpen ? 'success' : 'default'}>{event.registrationOpen ? 'Open' : 'Closed'}</Badge>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-6 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">{selectedEvent ? 'Edit quiz event' : 'Create new quiz event'}</h2>
                <p className="text-sm text-slate-500">Set up timers, scoring, shuffle options and auto-submit behavior.</p>
              </div>
              {selectedEvent ? (
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={handleDeleteEvent}>Delete event</Button>
                  <Button onClick={() => selectedEvent && loadEventDetails(selectedEvent)}>Refresh</Button>
                </div>
              ) : null}
            </div>
            <form onSubmit={handleSubmitEvent(handleEventSubmit)} className="grid gap-4 lg:grid-cols-2">
              <Input label="Title" {...registerEvent('title')} error={eventErrors.title?.message} />
              <Input label="Category" {...registerEvent('category')} error={eventErrors.category?.message} />
              <Textarea label="Description" {...registerEvent('description')} error={eventErrors.description?.message} className="lg:col-span-2" />
              <div>
                <label className="block text-sm font-medium text-slate-700">Track</label>
                <select className="mt-1 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200" {...registerEvent('assignedTrack')}>
                  <option value="technical">Technical</option>
                  <option value="non-technical">Non-technical</option>
                </select>
              </div>
              <Input label="Timer (seconds)" type="number" {...registerEvent('timerSeconds')} error={eventErrors.timerSeconds?.message} />
              <Input label="Total questions" type="number" {...registerEvent('totalQuestions')} error={eventErrors.totalQuestions?.message} />
              <Input label="Passing marks" type="number" {...registerEvent('passingMarks')} error={eventErrors.passingMarks?.message} />
              <Input label="Negative mark" type="number" {...registerEvent('negativeMark')} error={eventErrors.negativeMark?.message} />
              <div className="space-y-3 lg:col-span-2">
                <label className="flex items-center gap-3 text-sm text-slate-700">
                  <input type="checkbox" {...registerEvent('registrationOpen')} className="h-5 w-5 rounded border-slate-300 text-sky-600" />
                  Registration open
                </label>
                <label className="flex items-center gap-3 text-sm text-slate-700">
                  <input type="checkbox" {...registerEvent('shuffleQuestions')} className="h-5 w-5 rounded border-slate-300 text-sky-600" />
                  Shuffle questions
                </label>
                <label className="flex items-center gap-3 text-sm text-slate-700">
                  <input type="checkbox" {...registerEvent('shuffleOptions')} className="h-5 w-5 rounded border-slate-300 text-sky-600" />
                  Shuffle options
                </label>
                <label className="flex items-center gap-3 text-sm text-slate-700">
                  <input type="checkbox" {...registerEvent('autoSubmitOnTimeout')} className="h-5 w-5 rounded border-slate-300 text-sky-600" />
                  Auto submit on timeout
                </label>
              </div>
              <div className="lg:col-span-2 flex flex-wrap gap-3 pt-3">
                <Button type="submit">Save quiz event</Button>
                <Button variant="secondary" type="button" onClick={openNewEvent}>Reset form</Button>
              </div>
            </form>
            {eventErrors.category?.message ? <p className="text-sm text-rose-600">{eventErrors.category.message}</p> : null}
            {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          </Card>

          {selectedEvent ? (
            <Card className="space-y-6 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Question bank</h2>
                  <p className="text-sm text-slate-500">Manage questions, import from CSV/Excel, or generate AI-backed items.</p>
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <h3 className="text-base font-semibold">AI question generator</h3>
                  <div className="space-y-3">
                    <Input label="Topic" value={generator.topic} onChange={(event) => setGenerator({ ...generator, topic: event.target.value })} />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Difficulty</label>
                        <select value={generator.difficulty} onChange={(event) => setGenerator({ ...generator, difficulty: event.target.value as GeneratorValues['difficulty'] })} className="mt-1 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200">
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Type</label>
                        <select value={generator.type} onChange={(event) => setGenerator({ ...generator, type: event.target.value as QuizQuestionType })} className="mt-1 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200">
                          <option value="mcq">MCQ</option>
                          <option value="true-false">True/False</option>
                          <option value="fill-in">Fill in the blanks</option>
                          <option value="short-answer">Short answer</option>
                        </select>
                      </div>
                      <div>
                        <Input label="Count" type="number" value={generator.count} onChange={(event) => setGenerator({ ...generator, count: Math.max(1, Number(event.target.value)) })} />
                      </div>
                    </div>
                    <Button type="button" onClick={handleGenerateQuestions}>Generate questions</Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-semibold">Import questions</h3>
                  <p className="text-sm text-slate-500">Import CSV or Excel with headers: prompt, type, options, answer, difficulty, tags, marks.</p>
                  <input type="file" accept=".csv,.xls,.xlsx" onChange={handleFileImport} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200" />
                  {importing ? <p className="text-sm text-slate-500">Importing…</p> : null}
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3">
                  <h3 className="text-base font-semibold">Questions</h3>
                  {questions.length === 0 ? (
                    <p className="text-sm text-slate-500">No questions yet. Add one manually or generate using AI.</p>
                  ) : (
                    <div className="space-y-3">
                      {questions.map((question) => (
                        <Card key={question.id} className="p-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="font-semibold text-slate-900">{question.prompt}</p>
                              <p className="text-sm text-slate-500">{question.type} • {question.difficulty} • {question.marks} pts</p>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="secondary" onClick={() => handleEditQuestion(question)}>Edit</Button>
                              <Button variant="ghost" onClick={() => handleDeleteQuestion(question.id)}>Delete</Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h3 className="text-base font-semibold">Question editor</h3>
                  <form onSubmit={handleSubmitQuestion(handleQuestionSubmit)} className="grid gap-4">
                    <Textarea label="Prompt" {...registerQuestion('prompt')} error={questionErrors.prompt?.message} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Type</label>
                        <select {...registerQuestion('type')} className="mt-1 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200">
                          <option value="mcq">MCQ</option>
                          <option value="true-false">True/False</option>
                          <option value="fill-in">Fill in the blanks</option>
                          <option value="short-answer">Short answer</option>
                        </select>
                      </div>
                      <div>
                        <Input label="Marks" type="number" {...registerQuestion('marks')} error={questionErrors.marks?.message} />
                      </div>
                    </div>
                    {watchQuestion('type') === 'mcq' ? (
                      <Textarea label="Options (one per line)" {...registerQuestion('options')} error={questionErrors.options?.message} />
                    ) : null}
                    <Input label="Answer" {...registerQuestion('answer')} error={questionErrors.answer?.message} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Difficulty</label>
                        <select {...registerQuestion('difficulty')} className="mt-1 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200">
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>
                      <Input label="Tags (comma-separated)" {...registerQuestion('tags')} />
                    </div>
                    <div className="flex gap-3">
                      <Button type="submit">Save question</Button>
                      <Button variant="secondary" type="button" onClick={() => resetQuestion({ prompt: '', type: 'mcq', options: '', answer: '', difficulty: 'easy', tags: '', marks: 1 })}>Clear</Button>
                    </div>
                  </form>
                </div>
              </div>
            </Card>
          ) : null}

          {selectedEvent ? (
            <Card className="space-y-6 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Live quiz reporting</h2>
                  <p className="text-sm text-slate-500">View active participants, leaderboard, and download result exports.</p>
                </div>
                <Button onClick={handleExport}>Export results</Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Card className="space-y-2 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Participants</p>
                  <p className="text-3xl font-semibold text-slate-900">{attempts.length}</p>
                </Card>
                <Card className="space-y-2 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Live sessions</p>
                  <p className="text-3xl font-semibold text-slate-900">{liveCount}</p>
                </Card>
                <Card className="space-y-2 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Submitted</p>
                  <p className="text-3xl font-semibold text-slate-900">{submittedCount}</p>
                </Card>
              </div>
              <div>
                <h3 className="text-base font-semibold">Leaderboard</h3>
                {leaderboard.length === 0 ? (
                  <p className="text-sm text-slate-500">No graded attempts yet.</p>
                ) : (
                  <div className="grid gap-3">
                    {leaderboard.slice(0, 10).map((attempt) => (
                      <div key={attempt.id} className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div>
                          <p className="font-semibold text-slate-900">{attempt.userName}</p>
                          <p className="text-sm text-slate-500">{attempt.status} • {attempt.passed ? 'Pass' : 'Fail'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-slate-900">{attempt.score}</p>
                          <p className="text-sm text-slate-500">{attempt.percentage.toFixed(1)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </section>
  );
}
