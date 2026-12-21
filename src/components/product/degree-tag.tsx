import { Tag } from "@/components/product/tag";
import type { Company } from "@/services/comlinked";
import { degreeLabel, hasClaimed } from "@/services/comlinked";

/** The degrees a tag names. A Company further away, unclaimed or unreachable shows none. */
const SHOWN = ["1st", "2nd", "3rd"];

/** A Company's Connection Degree as a small tag, read aloud as "2nd degree connection". */
export function DegreeTag({ c }: { c: Pick<Company, "id" | "joinedDay"> }) {
  const degree = degreeLabel(c);
  if (!hasClaimed(c.id) || !SHOWN.includes(degree)) return null;
  return (
    <Tag tone="line" cls="a-degree">
      <span aria-hidden="true">{degree}</span>
      <span className="sr-only">{degree} degree connection</span>
    </Tag>
  );
}
