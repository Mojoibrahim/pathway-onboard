import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, Bell, BriefcaseBusiness, Check,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3, Download,
  FileCheck2, FileText, Filter, Globe2, Landmark, LayoutDashboard, LockKeyhole, Menu,
  MoreHorizontal, Plus, Printer, Search, ShieldCheck, SlidersHorizontal, Sparkles, WalletCards,
  X,
} from 'lucide-react';

const initialCases = [
  { id: 'case-001', name: 'Amina Hassan', role: 'Customer Experience Associate', company: 'Kijani Market', initials: 'AH', color: 'green', status: 'On track', progress: 75, startDate: '2026-06-15', permitExpiry: '2027-03-14', permit: 'Valid Refugee ID', payout: 'Local bank', contract: 'Standard Local Employment', salary: 'KES 85,000 / month', phases: [true, true, true, false] },
  { id: 'case-002', name: 'Samuel Okello', role: 'Community Program Fellow', company: 'Mwangaza Initiative', initials: 'SO', color: 'amber', status: 'Legal review', progress: 38, startDate: '2026-07-01', permitExpiry: '2026-06-10', permit: 'Renewal pending', payout: 'M-Pesa · verification pending', contract: 'Fixed-Term Fellowship · pending review', salary: 'KES 62,000 / month', phases: [true, false, false, false] },
];

const seedTasks = {
  'case-001': [
    { title: 'Refugee ID reviewed', owner: 'HR', status: 'Completed', note: 'Verified in person · 12 May' },
    { title: 'Compliance matrix confirmed', owner: 'HR', status: 'Completed', note: 'Version 2026.1' },
    { title: 'KRA PIN shared securely', owner: 'Candidate', status: 'Completed', note: 'Received · 13 May' },
    { title: 'Employment agreement signed', owner: 'Candidate', status: 'Completed', note: 'Both parties signed' },
    { title: 'Local bank account verified', owner: 'HR', status: 'Completed', note: 'KYC confirmation received' },
    { title: '$1 Test Micro-Transfer Verified', owner: 'HR', status: 'Completed', note: 'Verified · 14 May' },
    { title: 'Payroll details locked in', owner: 'HR', status: 'In Progress', note: '' },
  ],
  'case-002': [
    { title: 'Permit renewal receipt collected', owner: 'Candidate', status: 'Completed', note: 'Renewal receipt · 18 May' },
    { title: 'Work authorization re-check', owner: 'Legal Partner', status: 'Blocked / Legal Triage', note: 'Confirm interim work eligibility before start date.' },
    { title: 'Compliance matrix confirmed', owner: 'HR', status: 'In Progress', note: '' },
    { title: 'Fellowship agreement review', owner: 'Legal Partner', status: 'Blocked / Legal Triage', note: 'Awaiting authorization review.' },
    { title: 'M-Pesa name and ID match', owner: 'Candidate', status: 'In Progress', note: 'KYC review underway' },
    { title: '$1 Test Micro-Transfer Verified', owner: 'HR', status: 'In Progress', note: 'Required before first payday' },
    { title: 'Payroll details locked in', owner: 'HR', status: 'In Progress', note: '' },
  ],
};

const matrixSeed = [
  { type: 'Identity', name: 'Refugee ID / Alien ID', rule: 'Check identity and document validity; confirm work authorization separately.', owner: 'HR + Candidate', renewal: 'Before expiry', color: 'blue' },
  { type: 'Work authorization', name: 'Work permit / renewal receipt', rule: 'A receipt alone does not establish work eligibility. Escalate pending, unclear, or expiring status.', owner: 'Legal Partner', renewal: 'Re-check before start', color: 'amber' },
  { type: 'Tax', name: 'KRA PIN', rule: 'Collect through an approved secure channel; confirm applicable PAYE obligations with payroll/tax adviser.', owner: 'Candidate + HR', renewal: 'On onboarding', color: 'violet' },
  { type: 'Contracting', name: 'Written employment / fellowship terms', rule: 'Choose structure only after location, authorization, entity status, and worker classification review.', owner: 'HR + Legal Partner', renewal: 'Before work begins', color: 'green' },
  { type: 'Payout rail', name: 'M-Pesa / mobile money', rule: 'Match registered account name and ID; confirm account limits and provider KYC requirements.', owner: 'Candidate + HR', renewal: 'Before first payday', color: 'green' },
  { type: 'Payout rail', name: 'Kenyan local bank account', rule: 'Bank KYC requirements vary. Provide truthful employer and income details; confirm directly with bank.', owner: 'Candidate + HR', renewal: 'Before first payday', color: 'green' },
  { type: 'Payout rail', name: 'Cross-border payout provider', rule: 'Check provider acceptance, recipient eligibility, fees, FX, reporting, and applicable regulations.', owner: 'HR + Legal Partner', renewal: 'Per payment', color: 'blue' },
  { type: 'Payroll', name: 'PAYE and statutory deductions', rule: 'Confirm current Kenya Revenue Authority and statutory contribution requirements with payroll adviser.', owner: 'HR', renewal: 'Every payroll cycle', color: 'violet' },
];

const phases = [
  { title: 'Pre-offer & document triage', range: 'Days 1–3', icon: FileCheck2 },
  { title: 'Contracting & engagement', range: 'Days 4–7', icon: BriefcaseBusiness },
  { title: 'Banking & payment setup', range: 'Days 5–10 · parallel', icon: WalletCards },
  { title: 'Day-1 readiness & handoff', range: 'Day 10+', icon: ShieldCheck },
];

function App() {
  const [page, setPage] = useState('Overview');
  const [role, setRole] = useState('employer');
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedId, setSelectedId] = useState('case-002');
  const [cases, setCases] = useState(initialCases);
  const [tasks, setTasks] = useState(seedTasks);
  const [matrix, setMatrix] = useState(matrixSeed);
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    fetch('/api/cases', { headers: { 'x-user-role': role } }).then((res) => {
      if (!res.ok) throw new Error('API unavailable');
      return res.json();
    }).then((data) => {
      setCases(data);
      setTasks(Object.fromEntries(data.map((item) => [item.id, item.tasks || seedTasks[item.id] || []])));
      setApiOnline(true);
    }).catch(() => setApiOnline(false));
    fetch('/api/matrix', { headers: { 'x-user-role': role } }).then((res) => {
      if (!res.ok) throw new Error('API unavailable');
      return res.json();
    }).then(setMatrix).catch(() => {});
  }, [role]);

  const candidate = cases.find((item) => item.id === selectedId) || cases[0];
  const updateTask = async (index, updates) => {
    const updated = (tasks[selectedId] || []).map((task, i) => i === index ? { ...task, ...updates } : task);
    setTasks({ ...tasks, [selectedId]: updated });
    try {
      await fetch(`/api/cases/${selectedId}/tasks/${index}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-user-role': role },
        body: JSON.stringify(updates),
      });
    } catch { /* local demo remains usable if the API is offline */ }
  };

  const changePage = (next) => {
    setPage(next);
    setMobileNav(false);
  };

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-[#172a3a]">
      <aside className={`no-print fixed inset-y-0 left-0 z-30 flex w-[248px] flex-col border-r border-[#e7eae6] bg-white transition-transform lg:translate-x-0 ${mobileNav ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[77px] items-center gap-3 border-b border-[#edf0ec] px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183d3b] text-white"><Activity size={19} /></div>
          <div><div className="text-[15px] font-bold tracking-[-.4px]">Pathway<span className="text-[#298271]">Onboard</span></div><div className="text-[10px] font-medium tracking-[1.4px] text-slate-400">PEOPLE, MADE READY</div></div>
          <button className="ml-auto text-slate-400 lg:hidden" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="px-4 pt-6">
          <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-slate-400">Workspace</div>
          <NavButton active={page === 'Overview'} icon={LayoutDashboard} label="Overview" onClick={() => changePage('Overview')} />
          <NavButton active={page === 'Onboarding'} icon={ClipboardCheck} label="Onboarding tracker" count="2" onClick={() => changePage('Onboarding')} />
          <NavButton active={page === 'Decision tree'} icon={Sparkles} label="Can we hire?" onClick={() => changePage('Decision tree')} />
          <NavButton active={page === 'KYC letter'} icon={FileText} label="KYC letter" onClick={() => changePage('KYC letter')} />
          <NavButton active={page === 'Compliance matrix'} icon={ShieldCheck} label="Compliance matrix" onClick={() => changePage('Compliance matrix')} />
        </div>
        <div className="mt-auto p-4">
          <div className="mb-3 rounded-xl border border-[#e8eeea] bg-[#f7faf8] p-3.5">
            <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-[#29443f]"><LockKeyhole size={13} /> Privacy-first workspace</div>
            <p className="m-0 text-[11px] leading-[1.55] text-slate-500">Share sensitive documents only through your approved secure channel.</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6efec] text-[12px] font-bold text-[#3d7368]">JM</div>
            <div className="min-w-0 flex-1"><div className="text-[12px] font-semibold">Jordan Mwangi</div><div className="text-[10px] text-slate-400">Kijani Market · HR</div></div>
            <MoreHorizontal size={17} className="text-slate-400" />
          </div>
        </div>
      </aside>
      {mobileNav && <button className="fixed inset-0 z-20 bg-slate-950/25 lg:hidden" onClick={() => setMobileNav(false)} aria-label="Close menu backdrop" />}
      <div className="min-h-screen lg:ml-[248px]">
        <header className="no-print sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-[#e8ebe7] bg-[#f6f7f5]/95 px-5 backdrop-blur md:px-9">
          <div className="flex items-center gap-3"><button className="rounded-lg p-2 text-slate-500 hover:bg-white lg:hidden" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={19} /></button><div className="text-[12px] text-slate-400">Workspace <ChevronRight className="mx-1 inline" size={13} /> <span className="font-semibold text-[#263a46]">{page}</span></div></div>
          <div className="flex items-center gap-2 md:gap-4">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#e6e9e5] bg-white px-2.5 py-1.5 text-[10px] text-slate-500 sm:flex"><span className={`h-1.5 w-1.5 rounded-full ${apiOnline ? 'bg-emerald-500' : 'bg-amber-400'}`} />{apiOnline ? 'Synced' : 'Demo data'}</span>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-500"><span className="hidden sm:inline">Viewing as</span><select className="max-w-[118px] rounded-lg border border-[#e4e9e5] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#29443f] outline-none" value={role} onChange={(event) => setRole(event.target.value)} aria-label="Choose user role"><option value="employer">Employer / HR</option><option value="candidate">Candidate</option><option value="legal">Legal partner</option></select></label>
            <button aria-label="Notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-white"><Bell size={17} /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#e29a42]" /></button>
          </div>
        </header>
        <main className="mx-auto max-w-[1330px] px-5 pb-12 pt-7 md:px-9 md:pt-9">
          {page === 'Overview' && <Overview cases={cases} onNavigate={changePage} onSelect={(id) => { setSelectedId(id); changePage('Onboarding'); }} />}
          {page === 'Onboarding' && <OnboardingTracker role={role} cases={cases} candidate={candidate} selectedId={selectedId} setSelectedId={setSelectedId} tasks={tasks[selectedId] || []} updateTask={updateTask} />}
          {page === 'Decision tree' && <DecisionTreeWizard role={role} />}
          {page === 'KYC letter' && <KycLetterGenerator candidate={candidate} />}
          {page === 'Compliance matrix' && <ComplianceMatrix matrix={matrix} />}
        </main>
      </div>
    </div>
  );
}

function NavButton({ active, icon: Icon, label, count, onClick }) {
  return <button onClick={onClick} className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-[10px] text-left text-[12px] transition ${active ? 'bg-[#edf4f1] font-semibold text-[#236254]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}><Icon size={16} strokeWidth={active ? 2 : 1.8} /><span className="flex-1">{label}</span>{count && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-slate-500">{count}</span>}</button>;
}

function PageTitle({ eyebrow, title, detail, action, children }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-[#628379]">{eyebrow}</div><h1 className="m-0 text-[25px] font-semibold tracking-[-.8px] text-[#1d3340] md:text-[28px]">{title}</h1>{detail && <p className="mb-0 mt-2 text-[12px] text-slate-500">{detail}</p>}</div>{action || children}</div>;
}

function Overview({ cases, onNavigate, onSelect }) {
  const active = cases.filter((item) => item.status !== 'Completed').length;
  return <>
    <PageTitle eyebrow="Monday, 18 May 2026" title="Good morning, Jordan" detail="A clearer path from first conversation to first payday." action={<button onClick={() => onNavigate('Decision tree')} className="flex items-center gap-2 rounded-lg bg-[#1d4943] px-4 py-2.5 text-[11px] font-semibold text-white shadow-sm hover:bg-[#163c37]"><Plus size={15} /> Start an onboarding</button>} />
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-[#1d4943] p-5 text-white md:p-7">
      <div className="soft-grid pointer-events-none absolute inset-0 opacity-[.14]" />
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-xl"><div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[1.2px] text-emerald-100"><Sparkles size={12} /> Your onboarding snapshot</div><div className="text-[20px] font-semibold tracking-[-.4px] md:text-[23px]">Good processes make room for great people.</div><p className="mb-0 mt-2 max-w-lg text-[11px] leading-relaxed text-white/65">Two people are finding their way to work. One item needs your attention before the next step can begin.</p></div>
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.08] px-4 py-3"><div className="flex -space-x-2"><Avatar name="Amina Hassan" color="green" small /><Avatar name="Samuel Okello" color="amber" small /></div><div><div className="text-[17px] font-semibold">{active} <span className="text-[11px] font-normal text-white/65">active pathways</span></div><button onClick={() => onNavigate('Onboarding')} className="mt-0.5 text-[10px] text-emerald-200 hover:text-white">View all candidates <ArrowRight className="ml-1 inline" size={12} /></button></div></div>
      </div>
    </div>
    <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Metric icon={ClipboardCheck} label="In progress" value="02" caption="Active onboarding" color="teal" />
      <Metric icon={Clock3} label="Needs attention" value="01" caption="Legal triage required" color="amber" />
      <Metric icon={BadgeCheck} label="Ready for day one" value="00" caption="This month" color="blue" />
      <Metric icon={Globe2} label="Payment rails" value="02" caption="Verified for payday" color="green" />
    </section>
    <section className="mb-7">
      <div className="mb-3 flex items-center justify-between"><div><h2 className="m-0 text-[15px] font-semibold">People on their way</h2><p className="mb-0 mt-1 text-[10px] text-slate-500">A shared view of the next right step.</p></div><button onClick={() => onNavigate('Onboarding')} className="text-[10px] font-semibold text-[#35695e] hover:underline">Open tracker <ArrowRight className="ml-1 inline" size={12} /></button></div>
      <div className="grid gap-3 lg:grid-cols-2">{cases.map((item) => <CaseCard key={item.id} item={item} onClick={() => onSelect(item.id)} />)}</div>
    </section>
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <section className="rounded-xl border border-[#e8ebe7] bg-white p-4 md:p-5"><div className="mb-4 flex items-center justify-between"><div><h2 className="m-0 text-[13px] font-semibold">A steady rhythm</h2><p className="mb-0 mt-1 text-[10px] text-slate-500">Small steps, in the right order.</p></div><span className="rounded-md bg-[#f3f6f4] px-2 py-1 text-[9px] text-slate-500">4 phases</span></div><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{phases.map((phase, index) => <div key={phase.title} className="rounded-lg border border-[#edf0ed] p-3"><div className={`mb-2 flex h-7 w-7 items-center justify-center rounded-lg ${index === 0 ? 'bg-[#e6f1ec] text-[#39816d]' : 'bg-[#f1f3f2] text-slate-500'}`}><phase.icon size={14} /></div><div className="text-[10px] font-semibold leading-snug">{phase.title}</div><div className="mt-1 text-[9px] text-slate-400">{phase.range}</div></div>)}</div></section>
      <section className="rounded-xl border border-[#e8ebe7] bg-white p-4 md:p-5"><div className="mb-3 flex items-center gap-2"><div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff4e2] text-[#c68635]"><Bell size={14} /></div><h2 className="m-0 text-[13px] font-semibold">A gentle reminder</h2></div><p className="text-[11px] leading-relaxed text-slate-600"><strong>Samuel’s renewal needs a closer look.</strong> Please ask your legal partner to confirm work authorization before agreeing a start date.</p><button onClick={() => onSelect('case-002')} className="text-[10px] font-semibold text-[#35695e] hover:underline">Review Samuel’s checklist <ArrowRight className="ml-1 inline" size={12} /></button></section>
    </div>
    <p className="mt-6 text-[9px] leading-relaxed text-slate-400">This workspace organizes a process; it does not determine legal work authorization or replace advice from a qualified Kenyan legal, tax, or immigration professional.</p>
  </>;
}

function Metric({ icon: Icon, label, value, caption, color }) {
  const palettes = { teal: 'bg-[#eaf2ef] text-[#3d756a]', amber: 'bg-[#fbf2e7] text-[#b77d39]', blue: 'bg-[#edf1f8] text-[#60799d]', green: 'bg-[#eaf3ec] text-[#4c8661]' };
  return <div className="rounded-xl border border-[#e8ebe7] bg-white p-3.5 md:p-4"><div className="flex items-center justify-between"><div className="text-[10px] text-slate-500">{label}</div><span className={`flex h-7 w-7 items-center justify-center rounded-lg ${palettes[color]}`}><Icon size={14} /></span></div><div className="mt-2 text-[24px] font-semibold tracking-[-1px]">{value}</div><div className="text-[9px] text-slate-400">{caption}</div></div>;
}

function Avatar({ name, color, small = false }) {
  const initials = name.split(' ').map((part) => part[0]).join('');
  return <div className={`${small ? 'h-7 w-7 text-[8px]' : 'h-9 w-9 text-[10px]'} flex items-center justify-center rounded-full border-2 border-white font-bold ${color === 'amber' ? 'bg-[#f8ead8] text-[#94632f]' : 'bg-[#e3efe9] text-[#387563]'}`}>{initials}</div>;
}

function CaseCard({ item, onClick }) {
  const legal = item.status === 'Legal review';
  return <button onClick={onClick} className="rounded-xl border border-[#e8ebe7] bg-white p-4 text-left transition hover:border-[#c5d6cd] hover:shadow-sm md:p-5"><div className="flex items-start gap-3"><Avatar name={item.name} color={item.color} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><div className="text-[12px] font-semibold">{item.name}</div><span className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${legal ? 'bg-[#fff4e4] text-[#aa7430]' : 'bg-[#eaf4ed] text-[#4b8160]'}`}>{legal ? <><span className="mr-1 inline-block h-1 w-1 rounded-full bg-[#d49a46]" />{item.status}</> : <><span className="mr-1 inline-block h-1 w-1 rounded-full bg-[#4d936a]" />{item.status}</>}</span></div><div className="mt-1 text-[10px] text-slate-500">{item.role} <span className="mx-1 text-slate-300">·</span> {item.company}</div></div><ChevronRight size={16} className="mt-1 text-slate-400" /></div><div className="mt-4"><div className="mb-1.5 flex justify-between text-[9px] text-slate-500"><span>Pathway progress</span><span className="font-semibold text-[#395b53]">{item.progress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#edf0ed]"><div className={`h-full rounded-full ${legal ? 'bg-[#d6a051]' : 'bg-[#4b9178]'}`} style={{ width: `${item.progress}%` }} /></div></div><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-md bg-[#f4f6f4] px-2 py-1 text-[9px] text-slate-500">{item.permit}</span><span className="rounded-md bg-[#f4f6f4] px-2 py-1 text-[9px] text-slate-500">{item.payout.split(' · ')[0]}</span></div></button>;
}

function OnboardingTracker({ role, cases, candidate, selectedId, setSelectedId, tasks, updateTask }) {
  const [activePhase, setActivePhase] = useState(0);
  const [query, setQuery] = useState('');
  const visible = tasks.filter((task) => `${task.title} ${task.owner} ${task.status}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageTitle eyebrow="Shared pathway" title="Onboarding tracker" detail="The next step, the right owner, and a shared view of progress." action={<div className="flex items-center gap-2"><select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="rounded-lg border border-[#e4e9e5] bg-white px-3 py-2.5 text-[11px] outline-none" aria-label="Choose candidate">{cases.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button className="hidden rounded-lg border border-[#e4e9e5] bg-white px-3 py-2.5 text-[11px] text-slate-500 sm:block"><MoreHorizontal size={16} /></button></div>} />
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#e8ebe7] bg-white p-4">
      <Avatar name={candidate.name} color={candidate.color} /><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{candidate.name}</div><div className="mt-0.5 text-[10px] text-slate-500">{candidate.role} · {candidate.company}</div></div><div className="hidden text-right sm:block"><div className="text-[9px] text-slate-400">Planned start</div><div className="mt-1 text-[11px] font-medium">{formatDate(candidate.startDate)}</div></div><div className="hidden text-right sm:block"><div className="text-[9px] text-slate-400">Document status</div><div className={`mt-1 text-[11px] font-medium ${candidate.id === 'case-002' ? 'text-[#ac7936]' : 'text-[#43816b]'}`}>{candidate.permit}</div></div><div className="h-9 w-9 rounded-full border-[3px] border-[#e6eee9] border-t-[#4c8b73] p-1 text-center text-[8px] font-semibold leading-[23px]">{candidate.progress}%</div>
    </div>
    <section className="mb-5 grid grid-cols-2 gap-2 lg:grid-cols-4">{phases.map((phase, index) => { const Icon = phase.icon; const done = candidate.phases[index]; return <button key={phase.title} onClick={() => setActivePhase(index)} className={`rounded-xl border p-3 text-left transition md:p-4 ${activePhase === index ? 'border-[#a9c5b8] bg-[#f1f7f3]' : 'border-[#e8ebe7] bg-white hover:border-[#ccd9d1]'}`}><div className="flex items-center justify-between"><span className={`flex h-7 w-7 items-center justify-center rounded-lg ${done ? 'bg-[#e2f0e7] text-[#4a8765]' : 'bg-[#f0f2f0] text-slate-500'}`}>{done ? <Check size={14} /> : <Icon size={14} />}</span><span className={`text-[9px] ${done ? 'text-[#4d8667]' : 'text-slate-400'}`}>{done ? 'Complete' : `0${index + 1} / 04`}</span></div><div className="mt-3 text-[10px] font-semibold leading-snug">{phase.title}</div><div className="mt-1 text-[9px] text-slate-400">{phase.range}</div></button>; })}</section>
    {candidate.id === 'case-002' && <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#f1dfbf] bg-[#fff9ee] p-3.5"><div className="mt-0.5 text-[#b87c34]"><CircleHelp size={16} /></div><div className="flex-1"><div className="text-[11px] font-semibold text-[#75572d]">Legal triage needed before confirming a start date</div><div className="mt-1 text-[10px] leading-relaxed text-[#8b7047]">A renewal receipt may not itself authorize work. Have a qualified legal partner confirm Samuel’s current work eligibility. Do not treat this tracker as authorization evidence.</div></div><span className="rounded-full bg-[#f7e9ce] px-2 py-1 text-[8px] font-semibold text-[#986c32]">48h triage</span></div>}
    <div className="rounded-xl border border-[#e8ebe7] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef0ed] px-4 py-3 md:px-5"><div><h2 className="m-0 text-[13px] font-semibold">Phase {activePhase + 1}: {phases[activePhase].title}</h2><p className="mb-0 mt-1 text-[9px] text-slate-500">Every step has a clear owner. Keep sensitive documents in approved storage.</p></div><label className="flex items-center gap-2 rounded-lg border border-[#e8ebe7] px-2.5 py-2"><Search size={13} className="text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a step" className="w-28 border-0 text-[10px] outline-none sm:w-36" aria-label="Search checklist" /></label></div>
      <div className="divide-y divide-[#f0f2ef]">{visible.map((task) => { const index = tasks.indexOf(task); return <TaskRow key={task.title} task={task} index={index} updateTask={updateTask} role={role} />; })}{visible.length === 0 && <div className="p-8 text-center text-[11px] text-slate-400">No checklist items match that search.</div>}</div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef0ed] bg-[#fafbfa] px-4 py-3 md:px-5"><div className="flex gap-3 text-[9px] text-slate-400"><span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#60a37c]" />Completed</span><span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#d7a24f]" />In progress</span><span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#c87362]" />Legal triage</span></div><span className="text-[9px] text-slate-400">Last updated just now</span></div>
    </div>
    <div className="mt-5 grid gap-3 md:grid-cols-3"><InfoTile icon={Clock3} title="Permit expiry watch" text={`${daysUntil(candidate.permitExpiry)} days · ${formatDate(candidate.permitExpiry)}`} tone={candidate.id === 'case-002' ? 'amber' : 'green'} /><InfoTile icon={WalletCards} title="Payment channel" text={candidate.payout} tone="blue" /><InfoTile icon={LockKeyhole} title="Payday safeguard" text="Test micro-transfer required before first payday" tone="green" /></div>
  </>;
}

function TaskRow({ task, index, updateTask, role }) {
  const [note, setNote] = useState(task.note);
  const palette = task.status === 'Completed' ? 'bg-[#eaf4ed] text-[#4a8060]' : task.status === 'In Progress' ? 'bg-[#fff5e7] text-[#ac7734]' : 'bg-[#fbeeea] text-[#b35f4f]';
  const marker = task.status === 'Completed' ? 'bg-[#61a37b]' : task.status === 'In Progress' ? 'bg-[#d4a04a]' : 'bg-[#c87663]';
  return <div className="grid gap-2 px-4 py-3 md:grid-cols-[minmax(190px,1.3fr)_125px_160px_minmax(130px,1fr)] md:items-center md:px-5">
    <div className="flex items-center gap-2.5"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${marker}`} /><div className="text-[10px] font-medium">{task.title}</div></div>
    <div className="pl-4 md:pl-0"><span className={`rounded-full px-2 py-1 text-[9px] font-medium ${palette}`}>{task.status}</span></div>
    <div className="flex items-center gap-1.5 pl-4 text-[9px] text-slate-500 md:pl-0"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f0f3f1] text-[8px] font-semibold text-[#527267]">{task.owner === 'Candidate' ? 'C' : task.owner === 'HR' ? 'H' : 'L'}</span>{task.owner}</div>
    <div className="flex gap-1.5 pl-4 md:pl-0"><input value={note} onChange={(event) => setNote(event.target.value)} onBlur={() => note !== task.note && updateTask(index, { note })} placeholder="Add a private note…" disabled={role === 'candidate'} className="min-w-0 flex-1 rounded-md border border-[#eef0ed] bg-[#fbfcfb] px-2 py-1.5 text-[9px] outline-none focus:border-[#9dbdae] disabled:opacity-50" aria-label={`Note for ${task.title}`} /><select value={task.status} onChange={(event) => updateTask(index, { status: event.target.value })} disabled={role === 'candidate'} className="max-w-[100px] rounded-md border border-[#eef0ed] bg-white px-1 py-1 text-[8px] text-slate-500 disabled:opacity-50" aria-label={`Update status for ${task.title}`}><option>Completed</option><option>In Progress</option><option>Blocked / Legal Triage</option></select></div>
  </div>;
}
function daysUntil(date) { return Math.max(0, Math.ceil((new Date(`${date}T00:00:00`) - new Date('2026-05-18T00:00:00')) / 86400000)); }
function formatDate(date) { return new Date(`${date}T00:00:00`).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }); }
function InfoTile({ icon: Icon, title, text, tone }) { const colors = { amber: 'bg-[#fff5e7] text-[#b67c34]', green: 'bg-[#eaf4ed] text-[#4e8663]', blue: 'bg-[#edf2f8] text-[#627a9a]' }; return <div className="flex items-center gap-3 rounded-xl border border-[#e8ebe7] bg-white p-3"><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${colors[tone]}`}><Icon size={15} /></span><div><div className="text-[9px] text-slate-400">{title}</div><div className="mt-1 text-[10px] font-medium">{text}</div></div></div>; }

function DecisionTreeWizard({ role }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ documentation: '', location: '', duration: '', localEntity: null });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const questions = [
    { title: 'What documentation does the candidate currently hold?', detail: 'Start with what the person has today. Renewal status is a reason to pause and verify.', field: 'documentation', options: [['refugee-id', 'Refugee ID'], ['permit', 'Valid work permit'], ['asylum', 'Asylum seeker pass'], ['renewal', 'Pending renewal'], ['pending', 'Documentation pending']] },
    { title: 'Where will the work be performed?', detail: 'The worker’s physical work location matters, including for remote work.', field: 'location', options: [['on-site', 'Local, on-site'], ['local-remote', 'Local, remote'], ['cross-border', 'Cross-border, remote']] },
    { title: 'How long is the engagement expected to last?', detail: 'The actual working relationship—not just the contract label—can determine classification.', field: 'duration', options: [['permanent', 'Ongoing employment'], ['fellowship', 'Fixed-term fellowship'], ['project', 'Defined project']] },
    { title: 'Does the employer have a local legal entity?', detail: 'Confirm the employing entity and payroll setup with your local adviser.', field: 'localEntity', options: [['true', 'Yes, locally registered'], ['false', 'No, not locally registered']] },
  ];
  const current = questions[step];
  const pick = (value) => {
    const parsed = current.field === 'localEntity' ? value === 'true' : value;
    setAnswers({ ...answers, [current.field]: parsed });
  };
  const submit = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/decision', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-role': role }, body: JSON.stringify(answers) });
      if (!response.ok) throw new Error('Unable to evaluate this pathway. Please review your answers.');
      setResult(await response.json());
    } catch (error) {
      setResult(localRecommendation(answers));
      if (error.message !== 'Failed to fetch') window.alert(error.message);
    } finally { setLoading(false); }
  };
  return <>
    <PageTitle eyebrow="A thoughtful first check" title="Can we hire, and how?" detail="A guided first look at structure and next steps—not a determination of legal authorization." />
    <div className="mx-auto grid max-w-[970px] gap-5 lg:grid-cols-[1fr_285px]">
      <section className="rounded-xl border border-[#e8ebe7] bg-white p-5 md:p-7">
        {!result ? <>
          <div className="mb-6 flex items-center justify-between"><div className="text-[10px] font-semibold text-[#496b61]">QUESTION {step + 1} <span className="font-normal text-slate-400">OF {questions.length}</span></div><div className="text-[10px] text-slate-400">{Math.round((step / questions.length) * 100)}% complete</div></div>
          <div className="mb-6 h-1 overflow-hidden rounded-full bg-[#edf0ed]"><div className="h-full rounded-full bg-[#4b8a73] transition-all" style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
          <h2 className="m-0 text-[18px] font-semibold tracking-[-.4px]">{current.title}</h2><p className="mb-5 mt-2 text-[11px] text-slate-500">{current.detail}</p>
          <div className="grid gap-2">{current.options.map(([value, label]) => { const selected = String(answers[current.field]) === value; return <button key={value} onClick={() => pick(value)} className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-[11px] transition ${selected ? 'border-[#8bb3a0] bg-[#f0f7f3] font-medium text-[#2e6656]' : 'border-[#e9ede9] hover:border-[#c6d6cc]'}`}><span>{label}</span><span className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? 'border-[#498671] bg-[#498671] text-white' : 'border-[#d7ded9]'}`}>{selected && <Check size={10} />}</span></button>; })}</div>
          <div className="mt-6 flex justify-between"><button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex items-center gap-1.5 rounded-lg border border-[#e8ebe7] px-3 py-2 text-[10px] text-slate-500 disabled:opacity-40"><ArrowLeft size={13} /> Back</button>{step < questions.length - 1 ? <button onClick={() => setStep(step + 1)} disabled={answers[current.field] === '' || answers[current.field] === null} className="flex items-center gap-1.5 rounded-lg bg-[#1d4943] px-4 py-2 text-[10px] font-semibold text-white disabled:opacity-40">Continue <ArrowRight size={13} /></button> : <button onClick={submit} disabled={answers[current.field] === null || answers[current.field] === '' || loading} className="flex items-center gap-1.5 rounded-lg bg-[#1d4943] px-4 py-2 text-[10px] font-semibold text-white disabled:opacity-40">{loading ? 'Reviewing…' : 'See pathway'} <ArrowRight size={13} /></button>}</div>
        </> : <div><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold ${result.requiresLegal ? 'bg-[#fff4e4] text-[#a77031]' : 'bg-[#eaf4ed] text-[#4b8060]'}`}>{result.requiresLegal ? <CircleHelp size={12} /> : <CheckCircle2 size={12} />}{result.requiresLegal ? 'Legal review recommended' : 'Initial pathway identified'}</span><h2 className="mb-1 mt-4 text-[19px] font-semibold">{result.contract}</h2><p className="mt-1 text-[11px] leading-relaxed text-slate-500">{result.escalation}</p><div className="mt-5 rounded-lg bg-[#f6f8f6] p-4"><div className="mb-2 text-[10px] font-semibold">Suggested preparation checklist</div>{result.forms.map((item) => <div key={item} className="flex items-center gap-2 border-t border-[#e9edea] py-2 text-[10px] text-slate-600"><CheckCircle2 size={13} className="text-[#65907d]" />{item}</div>)}</div><div className="mt-4 flex flex-wrap gap-2"><button onClick={() => { setResult(null); setStep(0); setAnswers({ documentation: '', location: '', duration: '', localEntity: null }); }} className="rounded-lg border border-[#e6eae6] px-3 py-2 text-[10px] text-slate-600">Start again</button><button onClick={() => window.print()} className="rounded-lg bg-[#1d4943] px-3 py-2 text-[10px] font-semibold text-white">Print summary</button></div><p className="mb-0 mt-4 text-[9px] leading-relaxed text-slate-400">This is workflow guidance, not legal or immigration advice. Do not treat any document type as automatic work authorization. Verify the current rules with a qualified local legal professional.</p></div>}
      </section>
      <aside className="rounded-xl border border-[#e8ebe7] bg-white p-5"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4f1] text-[#4a786a]"><ShieldCheck size={17} /></div><h3 className="mb-2 mt-4 text-[12px] font-semibold">A note on work authorization</h3><p className="text-[10px] leading-relaxed text-slate-500">Identity and permission to work are distinct checks. A refugee ID, asylum document, or renewal receipt alone does not determine eligibility.</p><div className="my-4 border-t border-[#eef0ed]" /><h3 className="m-0 text-[11px] font-semibold">Every pathway should verify</h3>{['Current work location', 'Document validity and work rights', 'Employer and worker classification', 'Local payroll and tax requirements'].map((item) => <div key={item} className="flex gap-2 py-2 text-[9px] text-slate-500"><CheckCircle2 size={12} className="shrink-0 text-[#65907d]" />{item}</div>)}</aside>
    </div>
  </>;
}

function localRecommendation(input) {
  const requiresLegal = input.documentation !== 'permit' && input.documentation !== 'refugee-id' || input.location === 'cross-border' || !input.localEntity;
  const contract = input.location === 'cross-border' || !input.localEntity ? 'Employer of Record / Host Partner' : input.duration === 'fellowship' ? 'Fixed-Term Fellowship' : input.duration === 'project' ? 'Independent Contractor' : 'Standard Local Employment';
  return { contract, requiresLegal, escalation: requiresLegal ? 'Request a 48-hour legal triage to verify work eligibility and local structure before confirming a start date.' : 'No immediate escalation indicated. Verify documents and current local requirements before work begins.', forms: ['Candidate identity and work-authorization check', 'Employer compliance matrix', 'Written engagement agreement', 'KRA PIN and payroll setup', 'Payment channel KYC verification'] };
}

function KycLetterGenerator({ candidate }) {
  const [form, setForm] = useState({ name: candidate.name, id: '', title: candidate.role, start: candidate.startDate, compensation: candidate.salary, employer: candidate.company, contact: 'Jordan Mwangi · People Operations · hr@kijanimarket.co.ke' });
  const [saved, setSaved] = useState(false);
  const set = (key) => (event) => { setForm({ ...form, [key]: event.target.value }); setSaved(false); };
  return <>
    <PageTitle eyebrow="Bank-ready, candidate-approved" title="Employment verification letter" detail="Prepare a truthful, printable employer letter for the candidate’s bank or mobile-money KYC review." action={<button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg bg-[#1d4943] px-4 py-2.5 text-[10px] font-semibold text-white"><Printer size={14} /> Print / save PDF</button>} />
    <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#eee2ca] bg-[#fffaf0] p-3 text-[10px] leading-relaxed text-[#806a43]"><CircleHelp size={14} className="mt-0.5 shrink-0" />Provide only accurate information, obtain the candidate’s consent, and confirm the receiving institution’s requirements. This template does not guarantee account approval or replace the bank’s KYC process.</div>
    <div className="grid items-start gap-5 lg:grid-cols-[.8fr_1.2fr]">
      <section className="no-print rounded-xl border border-[#e8ebe7] bg-white p-5"><div className="mb-4 flex items-center gap-2"><div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#edf4f0] text-[#4d7f6d]"><FileText size={14} /></div><div className="text-[12px] font-semibold">Letter details</div></div><div className="space-y-3">{[['name', 'Candidate’s full legal name'], ['id', 'Refugee / Alien ID number'], ['title', 'Job title'], ['start', 'Start date'], ['compensation', 'Compensation terms'], ['employer', 'Employer legal name'], ['contact', 'Employer contact details']].map(([key, label]) => <label key={key} className="block text-[9px] font-medium text-slate-500">{label}<input type={key === 'start' ? 'date' : 'text'} value={form[key]} onChange={set(key)} placeholder={key === 'id' ? 'Enter securely; avoid sharing in screenshots' : ''} className="mt-1.5 w-full rounded-lg border border-[#e5eae6] bg-[#fcfdfc] px-3 py-2.5 text-[10px] text-[#233945] outline-none focus:border-[#97b8a8]" /></label>)}</div><button onClick={() => setSaved(true)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#dce7df] bg-[#f1f6f2] py-2.5 text-[10px] font-semibold text-[#376b57]"><CheckCircle2 size={13} />{saved ? 'Details ready to print' : 'Prepare letter'}</button><p className="mb-0 mt-3 text-[9px] leading-relaxed text-slate-400">Details stay in this browser session; do not enter sensitive identifiers on a shared device.</p></section>
      <article className="print-letter rounded-xl border border-[#e4e9e5] bg-white p-6 shadow-[0_8px_30px_rgba(27,48,42,.04)] md:p-9">
        <div className="mb-7 flex items-start justify-between border-b border-[#e8ece8] pb-5"><div><div className="text-[16px] font-semibold tracking-[-.4px] text-[#1c443c]">{form.employer || 'Employer name'}</div><div className="mt-1 text-[9px] text-slate-500">{form.contact}</div></div><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf4f0] text-[#4d7f6d]"><Landmark size={17} /></div></div>
        <div className="mb-5 text-right text-[10px] text-slate-500">{new Date().toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div className="mb-4 text-[10px]">To: <strong>Bank / Mobile Money KYC Team</strong></div>
        <h2 className="mb-4 text-center text-[15px] font-bold uppercase tracking-[.7px] text-[#1c443c]">Employment &amp; Income Verification</h2>
        <p className="text-[11px] leading-[1.9]">To whom it may concern,</p>
        <p className="text-[11px] leading-[1.9]">This letter confirms that <strong>{form.name || '[Candidate full legal name]'}</strong> (Refugee / Alien ID: <strong>{form.id || '[ID number]'}</strong>) is employed by <strong>{form.employer || '[Employer legal name]'}</strong> as a <strong>{form.title || '[Job title]'}</strong>, with an anticipated start date of <strong>{form.start ? formatDate(form.start) : '[Start date]'}</strong>.</p>
        <p className="text-[11px] leading-[1.9]">The agreed compensation is <strong>{form.compensation || '[Compensation terms]'}</strong>, subject to the applicable written agreement and statutory deductions. This letter is issued at the employee’s request solely to support an account application and identity / income verification. It is not a guarantee of continued employment, payment, account eligibility, or approval.</p>
        <p className="text-[11px] leading-[1.9]">Please contact the employer representative below if you require confirmation, subject to the employee’s consent and applicable privacy requirements.</p>
        <div className="mt-8 border-t border-[#e8ece8] pt-5"><div className="mb-7 text-[10px]">Sincerely,</div><div className="mb-1 h-px w-44 bg-[#70827a]" /><div className="text-[10px] font-semibold">{form.contact.split(' · ')[0] || '[Authorized representative]'}</div><div className="mt-1 text-[9px] text-slate-500">{form.contact.split(' · ').slice(1).join(' · ') || '[Title and contact details]'}</div><div className="mt-5 text-[8px] text-slate-400">Employer stamp / official letterhead, if applicable</div></div>
      </article>
    </div>
  </>;
}

function ComplianceMatrix({ matrix }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All topics');
  const categories = ['All topics', ...new Set(matrix.map((item) => item.type))];
  const rows = useMemo(() => matrix.filter((item) => (filter === 'All topics' || item.type === filter) && `${item.name} ${item.type} ${item.rule} ${item.owner}`.toLowerCase().includes(query.toLowerCase())), [matrix, filter, query]);
  return <>
    <PageTitle eyebrow="Kenya · practical reference" title="Employer compliance matrix" detail="A searchable one-page reference for the documents, decisions, and payment rails in this workflow." action={<button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border border-[#e4e9e5] bg-white px-3 py-2.5 text-[10px] font-medium text-slate-600"><Download size={14} /> Print reference</button>} />
    <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#eee2ca] bg-[#fffaf0] p-3 text-[10px] leading-relaxed text-[#806a43]"><CircleHelp size={14} className="mt-0.5 shrink-0" />This operational summary is not legal, tax, immigration, or bank advice. Kenyan rules and financial-institution KYC requirements can change; confirm details with qualified local advisers and the relevant institution.</div>
    <section className="overflow-hidden rounded-xl border border-[#e8ebe7] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef0ed] px-4 py-3 md:px-5"><div><h2 className="m-0 text-[13px] font-semibold">Kenya onboarding reference</h2><p className="mb-0 mt-1 text-[9px] text-slate-500">{rows.length} items · Updated for workflow planning</p></div><div className="flex w-full gap-2 sm:w-auto"><label className="flex flex-1 items-center gap-2 rounded-lg border border-[#e8ebe7] px-2.5 py-2 sm:w-48"><Search size={13} className="text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search matrix" className="w-full border-0 text-[10px] outline-none" aria-label="Search compliance matrix" /></label><label className="flex items-center gap-1.5 rounded-lg border border-[#e8ebe7] px-2"><Filter size={12} className="text-slate-400" /><select value={filter} onChange={(event) => setFilter(event.target.value)} className="max-w-[115px] border-0 bg-white py-2 text-[9px] outline-none" aria-label="Filter matrix category">{categories.map((category) => <option key={category}>{category}</option>)}</select></label></div></div>
      <div className="grid grid-cols-[1.1fr_2fr_.9fr] gap-3 bg-[#f8faf8] px-4 py-2.5 text-[8px] font-semibold uppercase tracking-[.9px] text-slate-400 md:grid-cols-[1fr_2.2fr_.9fr_1fr] md:px-5"><span>Document / topic</span><span>What to check</span><span className="hidden md:block">Owner</span><span>Review timing</span></div>
      <div className="divide-y divide-[#eef0ed]">{rows.map((row) => <MatrixRow key={row.name} row={row} />)}{rows.length === 0 && <div className="p-8 text-center text-[10px] text-slate-400">No matching references. Try another term or filter.</div>}</div>
      <div className="flex items-center gap-2 border-t border-[#eef0ed] bg-[#fafbfa] px-4 py-3 text-[9px] text-slate-400 md:px-5"><Globe2 size={13} />Localized to Kenyan workflows · For internal process guidance only</div>
    </section>
    <div className="mt-4 grid gap-3 md:grid-cols-3"><InfoTile icon={FileCheck2} title="Identity ≠ work rights" text="Verify current authorization with legal partner" tone="amber" /><InfoTile icon={WalletCards} title="Local payout options" text="M-Pesa · Kenyan bank · cross-border provider" tone="green" /><InfoTile icon={Activity} title="Payroll & tax" text="Confirm current obligations with a payroll adviser" tone="blue" /></div>
  </>;
}

function MatrixRow({ row }) {
  const colors = { blue: 'bg-[#edf2f8] text-[#627a9a]', amber: 'bg-[#fff5e7] text-[#ac7734]', violet: 'bg-[#f1eef8] text-[#776497]', green: 'bg-[#eaf4ed] text-[#4a8060]' };
  return <div className="grid grid-cols-[1.1fr_2fr_.9fr] gap-3 px-4 py-3.5 md:grid-cols-[1fr_2.2fr_.9fr_1fr] md:items-center md:px-5"><div><div className="text-[10px] font-medium">{row.name}</div><span className={`mt-1 inline-flex rounded-full px-1.5 py-0.5 text-[8px] ${colors[row.color] || colors.blue}`}>{row.type}</span></div><div className="text-[9px] leading-relaxed text-slate-500">{row.rule}</div><div className="hidden text-[9px] text-slate-500 md:block">{row.owner}</div><div className="text-[9px] text-slate-500">{row.renewal}</div></div>;
}

export default App;
