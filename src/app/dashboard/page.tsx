import Protected from "@/components/Protected";

export default function Dashboard(){
 return (
  <Protected>
   <h1 className="p-6 text-2xl">Dashboard</h1>
  </Protected>
 );
}
