import { useEffect, useState } from 'react'
import { fetchClassMembers } from '../../services/classMembers'

const defaultNames = ['tederix', 'chiwendu', 'nosa', 'elijah', 'joy', 'decky', 'godswill', 'gideon', 'pacem']

export default function ClassRoster() {
  const [members, setMembers] = useState(defaultNames.map((name, index) => ({ id: name, name, photo_url: '', display_order: index })))

  useEffect(() => { fetchClassMembers().then(({ data }) => { if (data.length) setMembers(data) }) }, [])

  return <section id="class-roster" className="border-y border-slate-200 bg-white py-20 lg:py-28">
    <div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="max-w-2xl"><p className="text-sm font-semibold text-royal">Our class</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Meet the NOVAPREP class.</h2><p className="mt-4 text-slate-600">The people learning, practising and growing together.</p></div>
      <div class="class-roster mt-10 flex flex-wrap justify-center gap-4">{members.map((member, index) => <article key={member.id} className="class-roster-member" style={{ '--member-delay': `${index * 120}ms` }}><div className="class-roster-photo">{member.photo_url ? <img src={member.photo_url} alt={member.name} /> : <span>{member.name.charAt(0).toUpperCase()}</span>}</div><p>{member.name}</p></article>)}</div>
    </div>
  </section>
}
