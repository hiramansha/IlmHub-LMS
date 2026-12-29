export function loadDb(){
const seed={students:[{id:1,n:'Ali Khan'},{id:2,n:'Sara Ahmed'},{id:3,n:'Hamza Raza'}],
courses:[{id:1,n:'Web Development',t:'Mr. Usman',e:[1,2]},{id:2,n:'Database Systems',t:'Ms. Ayesha',e:[1]}],
tasks:[{id:1,c:1,n:'Build a portfolio page',due:'2027-01-10',sub:{}}],
quizzes:[{id:1,c:1,q:'What does HTML stand for?',o:['HyperText Markup Language','High Tech Modern Language','Hyper Transfer Markup Language'],a:0,r:{}}],
att:{},news:[{id:1,n:'Mid-term exams will be held in January.'}]};
let db=seed;try{db=JSON.parse(localStorage.getItem('lms'))||seed}catch(e){}
const old={'Portfolio page banayein':'Build a portfolio page','HTML ka full form kya hai?':'What does HTML stand for?','Mid-term exams January mein honge.':'Mid-term exams will be held in January.','Sir Usman':'Mr. Usman','Miss Ayesha':'Ms. Ayesha'};
db=JSON.parse(JSON.stringify(db),(k,v)=>Object.hasOwn(old,v)?old[v]:v);
db.teachers??=[...new Set(db.courses.map(c=>c.t))].map((n,i)=>({id:i+1,n}));
db.lessons??=[{id:1,c:1,n:'Introduction to HTML',body:'HTML gives a web page its structure.',done:[]}];
// larger demo data, merged once so existing entries are kept
if(!db.v){
const names='Ali Khan,Sara Ahmed,Hamza Raza,Ayesha Malik,Bilal Hussain,Fatima Noor,Usman Tariq,Zainab Ali,Ahmed Shah,Maryam Iqbal,Hassan Javed,Hira Saleem,Abdullah Butt,Iqra Aslam,Danish Mehmood,Mahnoor Sheikh,Saad Qureshi,Laiba Farooq,Talha Nadeem,Amna Riaz'.split(',');
names.forEach((n,i)=>{if(!db.students.some(s=>s.n===n))db.students.push({id:100+i,n})});
const teachers=['Mr. Usman','Ms. Ayesha','Mr. Kamran','Ms. Sana','Dr. Imran','Ms. Rabia','Mr. Faisal','Dr. Nadia'];
teachers.forEach((n,i)=>{if(!db.teachers.some(t=>t.n===n))db.teachers.push({id:200+i,n})});
const subjects='Web Development,Database Systems,Programming Fundamentals,Object Oriented Programming,Data Structures,Software Engineering,Operating Systems,Computer Networks,Artificial Intelligence,Cyber Security,Mobile App Development,Cloud Computing,Graphic Design,Digital Marketing,Calculus,Statistics,English Composition,Communication Skills,Pakistan Studies,Islamic Studies'.split(',');
subjects.forEach((n,i)=>{if(!db.courses.some(c=>c.n===n))db.courses.push({id:300+i,n,t:teachers[i%8],e:db.students.filter((s,j)=>(i+j)%3===0).map(s=>s.id)})});
db.v=2}
// updated teacher names, applied once
if(db.v<3){
const list=["Ma'am Nadia","Ma'am Nazia","Ma'am Asma","Miss Lizy","Sir Afaq Ahmad","Sir Zaigham","Sir Umar","Sir Usman","Ma'am Sana","Sir Kamran","Ma'am Hina","Sir Bilal"];
const old=['Mr. Usman','Ms. Ayesha','Mr. Kamran','Ms. Sana','Dr. Imran','Ms. Rabia','Mr. Faisal','Dr. Nadia'];
db.teachers=db.teachers.filter(t=>!old.includes(t.n));
list.forEach((n,i)=>{if(!db.teachers.some(t=>t.n===n))db.teachers.push({id:400+i,n})});
let k=0;db.courses.forEach(c=>{if(old.includes(c.t))c.t=list[k++%list.length]});
db.v=3}
return db;
}
