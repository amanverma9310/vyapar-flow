import { Card, PageHeader } from "../components/ui";

export default function ComingSoon({ title, owner }: { title: string; owner: string }) {
  return (<>
    <PageHeader title={title} text={`Assigned to ${owner}.`} />
    <Card><p>This page has not been built yet.</p></Card>
  </>);
}
