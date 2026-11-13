// The Guangzhou sheet (/work/guangzhou): seventeen silent shots, in the order they were supplied (public/media/guangzhou/01 … 17).
// `seconds` is each shot's length; scripts/encode-guangzhou.py records the same in provenance.json and a test compares them.
// `wide` and `phone` place the frame on the page's grid as [first column, columns]: twelve columns from 900 px, six on phones.
// `set` names its exceptions (guangzhou-sheet.css): bleeds to the screen's edge, a frame set low or dropped, the two buses as a pair.
// `alt` describes the picture, in English and Norwegian, for readers who can't see it. Nothing on the page names a shot.
type Shot = { seconds: number; wide: [number, number]; phone: [number, number]; set?: string; alt: [string, string] };

export const guangzhouShots: Shot[] = [
  { seconds: 2.84, wide: [1, 4], phone: [1, 4], set: "low", alt: ["A wooden direction sign for Xihu Road and Jiaoyu Road on a grey brick wall.", "Et veiskilt i tre for Xihu Road og Jiaoyu Road på en grå murvegg."] },
  { seconds: 3.34, wide: [5, 8], phone: [1, 6], set: "phone-bleed", alt: ["A tree-lined street with parked cars and scooters outside a bank.", "En gate under trær med parkerte biler og scootere utenfor en bank."] },
  { seconds: 3.88, wide: [2, 4], phone: [3, 4], alt: ["Weathered apartment fronts above a colonnade, seen from below.", "Værbitte boligfasader over en søylegang, sett nedenfra."] },
  { seconds: 3.71, wide: [7, 6], phone: [1, 6], set: "drop", alt: ["People walk down a narrow lane past rows of shared bicycles.", "Folk går ned et smalt smug forbi rader av bysykler."] },
  { seconds: 2.71, wide: [1, 7], phone: [1, 3], set: "bleed-left", alt: ["A red flag on a pole in front of dense green trees.", "Et rødt flagg på en stang foran tette, grønne trær."] },
  { seconds: 1.71, wide: [10, 3], phone: [4, 3], set: "low drop", alt: ["People and a car pass an old stone gateway beside a red shopfront.", "Folk og en bil passerer en gammel steinport ved en rød butikkfasade."] },
  { seconds: 5.46, wide: [3, 10], phone: [1, 6], set: "phone-bleed bleed-right", alt: ["Bronze statues of robed figures on a shopping street.", "Bronsestatuer av skikkelser i kapper i en handlegate."] },
  { seconds: 2.71, wide: [1, 5], phone: [1, 5], alt: ["A busy street corner with shop signs, parked cars and shared bikes under trees.", "Et travelt gatehjørne med butikkskilt, parkerte biler og bysykler under trær."] },
  { seconds: 5.71, wide: [1, 12], phone: [1, 6], set: "phone-bleed bleed", alt: ["Two riders in helmets and reflective vests on a motorcycle by an orange door as a car sweeps past.", "To personer med hjelm og refleksvest på en motorsykkel ved en oransje dør mens en bil suser forbi."] },
  { seconds: 3.04, wide: [8, 5], phone: [2, 5], alt: ["A blue road sign among trees as a bus passes below.", "Et blått veiskilt mellom trær mens en buss passerer under."] },
  { seconds: 2.84, wide: [1, 6], phone: [1, 6], set: "pair-a", alt: ["A green city bus crosses behind passing cars.", "En grønn bybuss krysser bak biler i fart."] },
  { seconds: 2.04, wide: [7, 6], phone: [1, 6], set: "pair-b", alt: ["A green bus and a man on a scooter rush past the camera.", "En grønn buss og en mann på scooter farer forbi kameraet."] },
  { seconds: 2.79, wide: [2, 4], phone: [1, 4], set: "low", alt: ["A street sweeper in blue workwear sweeps leaves outside a clothing shop.", "En gatefeier i blått arbeidstøy feier løv utenfor en klesbutikk."] },
  { seconds: 4.3, wide: [6, 7], phone: [1, 6], set: "phone-bleed bleed-right", alt: ["A delivery rider in orange waits on a scooter at a crossing under large trees.", "Et bud i oransje venter på en scooter ved et kryss under store trær."] },
  { seconds: 1.46, wide: [1, 3], phone: [1, 3], alt: ["A pedestrian signal counts down in front of trees and a glass shopping centre.", "Et fotgjengerlys teller ned foran trær og et kjøpesenter i glass."] },
  { seconds: 2.79, wide: [5, 4], phone: [4, 3], set: "drop", alt: ["Shop signs in red and gold hang over a pavement.", "Butikkskilt i rødt og gull henger over et fortau."] },
  { seconds: 3.59, wide: [3, 8], phone: [1, 6], alt: ["A dark blue shopping-centre sign with a yellow arrow against the sky.", "Et mørkeblått kjøpesenterskilt med en gul pil mot himmelen."] },
];

/** The shots row by row, as the grid lays them out: a frame starts a new row unless it fits beside the one before it.
 *  The two buses are one row on every screen. A row's frames play together. */
export function guangzhouRows(layout: "wide" | "phone"): number[][] {
  const rows: number[][] = []; let edge = Infinity;
  guangzhouShots.forEach((shot, index) => {
    const [column, span] = shot[layout];
    if (column >= edge || shot.set?.includes("pair-b")) rows.at(-1)!.push(index); else rows.push([index]);
    edge = column + span;
  });
  return rows;
}

const total = Math.round(guangzhouShots.reduce((sum, shot) => sum + shot.seconds, 0));
/** All the shots end to end, as m:ss. */
export const guangzhouRuntime = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
