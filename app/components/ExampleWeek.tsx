import { subjectStyle, uniqueSubjects } from '@/lib/subjects'
import Timetable from './Timetable'

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const CLASSES = [
  ['Monday', '8:00 AM - 9:30 AM', 'Calculus II', 'Hall 201'],
  ['Monday', '11:00 AM - 12:30 PM', 'Physics', 'Lab 3'],
  ['Tuesday', '9:00 AM - 11:00 AM', 'Data Structures', 'Computer lab'],
  ['Tuesday', '2:00 PM - 3:30 PM', 'Technical Writing', 'Room 14'],
  ['Wednesday', '8:00 AM - 9:30 AM', 'Calculus II', 'Hall 201'],
  ['Wednesday', '1:00 PM - 3:00 PM', 'History', 'Room 8'],
  ['Thursday', '10:00 AM - 12:00 PM', 'Data Structures', 'Computer lab'],
  ['Friday', '9:00 AM - 10:30 AM', 'Physics', 'Hall 105'],
  ['Friday', '1:30 PM - 3:00 PM', 'Statistics', 'Room 22'],
].map(([day, time, subject, room], index) => ({ _id: String(index), day, time, subject, room }))

const SUBJECTS = uniqueSubjects(CLASSES.map((item) => item.subject))
export const exampleStyle = (subject: string) => subjectStyle(subject, SUBJECTS)

/** A made-up week, drawn with the same timetable students use. */
export default function ExampleWeek({ days = WEEK.length }: { days?: number }) {
  const shown = WEEK.slice(0, days)
  return <Timetable items={CLASSES.filter((item) => shown.includes(item.day))} days={shown} styleOf={exampleStyle} animate />
}
