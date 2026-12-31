// Marca do Vulcão: silhueta do lobo-guará, o mesmo desenho que o site usa no
// favicon e nos ícones (public/icons/wolf.svg → copiado para public/wolf.svg).
export default function WolfMark({ size = 20 }: { size?: number }) {
  return (
    <span className="ws-logo" aria-hidden>
      <img src={`${import.meta.env.BASE_URL}wolf.svg`} alt="" width={size} height={size} />
    </span>
  );
}
