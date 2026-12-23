import LayoutPanel from "../../../admin/layout";
import NoExisteEnElPanel from "../../../admin/not-found";

// El layout del panel sigue decidiendo: si no es la administradora, muestra "Iniciar sesión".
export default function NoExisteConMarco() {
  return (
    <LayoutPanel>
      <NoExisteEnElPanel />
    </LayoutPanel>
  );
}
