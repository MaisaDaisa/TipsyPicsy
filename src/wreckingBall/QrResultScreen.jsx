export function QrResultScreen({ qrCode, onDone }) {
  return (
    <section className="flex aspect-[3/2] w-[min(calc(100vw-24px),calc(150dvh-24px))] max-w-[1200px] flex-col items-center overflow-hidden bg-black px-[clamp(16px,3.2vw,38px)] py-[clamp(14px,2.5vw,30px)] text-[#f8e655] max-[800px]:w-[min(calc(100vw-16px),calc(150dvh-16px))]" aria-label="Photo session QR code">
      <header className="flex w-full shrink-0 items-center justify-between">
        <strong className="text-[clamp(15px,2vw,25px)] font-black">REDBERRY</strong>
        <button className="min-w-[110px] border border-[#f8e655] bg-black px-[18px] py-[9px] text-[clamp(13px,1.8vw,20px)] text-[#f8e655] transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f8e655]" onClick={onDone}>Done</button>
      </header>
      <h1 className="my-[clamp(16px,3vw,36px)] rotate-[-3deg] text-center leading-[1.08]">
        <span className="inline-block bg-[#f8e655] px-3 pb-[7px] pt-1 text-[clamp(18px,4.6vw,56px)] font-black tracking-[-0.035em] text-black">SCAN FOR THE EVIDENCE</span>
      </h1>
      <img className="block aspect-square w-[clamp(150px,26vw,320px)] bg-white" src={qrCode} alt="Scan to open the photo session" />
      <p className="mb-[3.5%] mt-auto text-center text-[clamp(16px,2.7vw,34px)] font-extrabold">Both photos. All the damage.</p>
    </section>
  );
}
