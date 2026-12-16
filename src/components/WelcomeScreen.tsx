interface WelcomeScreenProps {
  onStartGame: (players: number) => void;
}

const tiles = new Map([[17, 'home'], [22, 'pool'], [23, 'pool'], [24, 'pool'], [36, 'pool'], [37, 'pool'], [38, 'pool'], [41, 'resource'], [54, 'resource'], [69, 'rival'], [76, 'rival'], [82, 'rival']]);

export default function WelcomeScreen({ onStartGame }: WelcomeScreenProps) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#161e22] text-[#e9efec]">
      <header className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 border-b border-[#44535a] px-5 py-4 md:px-10">
        <b className="flex items-center gap-2"><span aria-hidden="true" className="font-mono text-[#abebbd]">▧</span> Tactical Control</b>
        <span className="text-right font-mono text-xs uppercase tracking-widest text-[#abebbd]">v0.1 beta</span>
      </header>
      <main className="mx-auto max-w-[1180px] px-5 py-10 md:px-10 md:py-16">
        <section className="grid items-center gap-9 md:grid-cols-2 md:gap-16" aria-labelledby="tc-title">
          <div>
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[.14em] text-[#abebbd]">Fictional real-time strategy game</p>
            <h1 id="tc-title" className="text-[clamp(3.1rem,8vw,6.2rem)] font-bold leading-[.93] tracking-[-.07em]">Tactical <span className="block text-[#abebbd]">Control</span></h1>
            <p className="my-5 max-w-[35ch] text-base leading-relaxed text-[#c1d0ce]">An abstract strategy board in your browser. Pick up resources, build a base, and play a match against a computer opponent.</p>
            <button type="button" onClick={() => onStartGame(2)} className="inline-flex min-h-[46px] items-center gap-4 rounded-sm bg-[#abebbd] px-4 py-2.5 font-semibold text-[#14241d] hover:bg-[#c8f5d5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#abebbd]">Start a game <span aria-hidden="true">→</span></button>
          </div>
          <figure className="min-w-0 rounded border border-[#506168] bg-[#202c32] p-3 md:p-4">
            <figcaption className="mb-3 flex flex-wrap items-center justify-between gap-1 font-mono text-xs uppercase tracking-wider text-[#c1d0ce]"><span>Board illustration</span><span>Not a live map</span></figcaption>
            <div aria-hidden="true" className="grid grid-cols-12 gap-[2px] rounded-sm bg-[#19242a] p-2">
              {Array.from({ length: 84 }, (_, i) => <span key={i} className={`aspect-square rounded-[2px] ${tiles.get(i) === 'home' ? 'bg-[#abebbd]' : tiles.get(i) === 'pool' ? 'bg-[#476b80]' : tiles.get(i) === 'resource' ? 'bg-[#d4b66b]' : tiles.get(i) === 'rival' ? 'bg-[#d09080]' : (i + Math.floor(i / 12)) % 3 === 0 ? 'bg-[#354a47]' : 'bg-[#2b3d3d]'}`} />)}
            </div>
          </figure>
        </section>
        <div className="mt-10 border-t border-[#44535a] pt-4 font-mono text-xs leading-relaxed text-[#c1d0ce]">A browser game with imaginary factions and a made-up board.</div>
      </main>
    </div>
  );
}
