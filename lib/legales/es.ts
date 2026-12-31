import type { TextosLegales } from "./tipos";

// La versión en español es la base; las otras son su traducción.
export const es: TextosLegales = {
  terminos: {
    titulo: "Términos y condiciones",
    secciones: [
      {
        titulo: "1. Partes y objeto",
        parrafos: [
          "Estos términos regulan la compra de productos digitales en este sitio (el «Sitio») entre la persona identificada en «Datos de la vendedora» (la «Vendedora») y quien realiza la compra (el «Cliente»).",
          "Los productos son patrones de crochet en formato PDF y cursos grabados. No incluyen el envío de bienes físicos ni clases presenciales.",
        ],
      },
      {
        titulo: "2. Precio y pago",
        parrafos: [
          "Los precios se expresan en pesos argentinos y son finales. Cuando el producto lo indique, también podrá pagarse en dólares estadounidenses.",
          "Los medios de pago son transferencia bancaria, efectivo y PayPal, según los disponibles para cada producto. El precio aplicable es el informado al momento de confirmar la compra.",
        ],
      },
      {
        titulo: "3. Entrega",
        parrafos: [
          "La Vendedora verifica cada pago. Una vez confirmada su recepción, habilita el producto en la cuenta del Cliente, en la sección «Mis compras». El producto se considera entregado en el momento de su habilitación.",
          "Los patrones también pueden comprarse sin cuenta. En ese caso, el acceso se otorga mediante un link personal que se envía al email indicado por el Cliente, y el producto se considera entregado en el momento de ese envío.",
          "El acceso es personal y no tiene fecha de vencimiento. Los patrones incluyen el email del Cliente como marca de agua.",
        ],
      },
      {
        titulo: "4. Licencia de uso",
        parrafos: [
          "La compra otorga una licencia de uso personal, no exclusiva e intransferible. Se prohíbe revender, publicar, distribuir o ceder el producto, total o parcialmente, y compartir la cuenta o el link personal con terceros.",
        ],
      },
      {
        id: "devoluciones",
        titulo: "5. Derecho de arrepentimiento",
        destacada: true,
        parrafos: [
          "El Cliente tiene derecho a revocar la compra dentro de los 10 días corridos contados desde la entrega del producto, sin expresar la causa y sin costo (Ley 24.240, art. 34, y Código Civil y Comercial, art. 1110). Si el plazo vence en un día inhábil en Argentina, se extiende hasta el primer día hábil siguiente. El derecho se ejerce mediante el link «BOTÓN DE ARREPENTIMIENTO» del Sitio.",
          "Este derecho no es aplicable si el Cliente abrió o descargó el producto antes de solicitar la revocación (Disposición 954/2025, art. 3, y Código Civil y Comercial, art. 1116). El Sitio registra la fecha y la hora de la primera apertura y de la primera descarga.",
        ],
      },
      {
        titulo: "6. Productos con fallas",
        parrafos: [
          "Si el producto es defectuoso, está incompleto o no coincide con lo ofrecido, el Cliente puede exigir, a su elección, su corrección, un producto equivalente o la devolución del precio, aunque lo haya abierto o descargado.",
        ],
      },
      {
        titulo: "7. Reembolsos",
        parrafos: [
          "Las compras no son reembolsables, salvo en los casos de los puntos 5 y 6 y en los demás que establezca la ley.",
          "Cuando corresponda, se reembolsa el total pagado, por el mismo medio de pago y sin costo para el Cliente. Efectuado el reembolso, se da de baja el acceso al producto.",
        ],
      },
      {
        titulo: "8. Contacto",
        parrafos: [
          "El Cliente puede comunicarse directamente con la Vendedora por los medios indicados en «Datos de la vendedora», o usar el «BOTÓN DE ARREPENTIMIENTO» para revocar una compra.",
        ],
      },
    ],
  },
  privacidad: {
    titulo: "Política de privacidad",
    secciones: [
      {
        titulo: "1. Datos y finalidad",
        parrafos: [
          "Los datos personales que se recolectan en este sitio (el «Sitio») integran una base de datos a cargo de la persona identificada en «Responsable de los datos». Son los datos de la cuenta o el email indicado al comprar sin cuenta, los datos de las compras y de su uso y de las solicitudes de arrepentimiento, y los datos técnicos de la conexión.",
          "Se utilizan únicamente para gestionar la cuenta, los pagos, el acceso a los productos, las devoluciones y los reclamos, y para obtener estadísticas de visitas que no identifican a las personas. El Sitio no solicita ni almacena datos de tarjetas ni claves bancarias.",
        ],
      },
      {
        titulo: "2. Datos obligatorios y opcionales",
        parrafos: [
          "El email es obligatorio para comprar o solicitar una revocación; sin él, esas gestiones no pueden realizarse. Los campos señalados como opcionales pueden dejarse vacíos. Si los datos son inexactos, es posible que no se pueda entregar el producto ni responder la solicitud.",
        ],
      },
      {
        titulo: "3. Destinatarios",
        parrafos: [
          "Los datos no se venden ni se ceden a terceros con fines comerciales. Solo acceden a ellos los proveedores de los servicios técnicos necesarios para el funcionamiento del Sitio, que pueden estar ubicados fuera de Argentina, y las autoridades cuando la ley lo exija.",
        ],
      },
      {
        titulo: "4. Seguridad, conservación y cookies",
        parrafos: [
          "Se aplican medidas técnicas y organizativas para proteger los datos. Se conservan mientras sean necesarios para las finalidades indicadas o mientras lo exija la ley.",
          "El Sitio utiliza solo las cookies necesarias para mantener la sesión iniciada. Los videos insertados pueden utilizar cookies propias al reproducirse.",
        ],
      },
      {
        titulo: "5. Derechos",
        parrafos: [
          "El titular de los datos puede ejercer en forma gratuita los derechos de acceso, rectificación, actualización y supresión por los medios indicados en «Responsable de los datos». El derecho de acceso gratuito puede ejercerse a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo (Ley 25.326, art. 14).",
        ],
      },
    ],
  },
};
