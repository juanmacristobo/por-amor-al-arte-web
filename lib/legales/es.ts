import type { TextosLegales } from "./tipos";

export const es: TextosLegales = {
  terminos: {
    titulo: "Términos y condiciones",
    bajada: "Las reglas de compra de este sitio, en palabras simples. Las aceptás cuando marcás la casilla al comprar; por mirar el sitio no aceptás nada.",
    secciones: [
      {
        titulo: "Qué se vende acá",
        parrafos: [
          "Patrones de crochet en PDF y cursos grabados. Son productos digitales: no se envía nada por correo. Algunos patrones son gratis.",
          "Las clases presenciales no se venden por el sitio: se coordinan por WhatsApp.",
        ],
      },
      {
        titulo: "Precios y formas de pago",
        parrafos: [
          "Los precios están en pesos argentinos y son finales. Algunos productos también tienen un precio en dólares, para pagar desde otros países con PayPal.",
          "Podés pagar por transferencia, en efectivo o con PayPal, según lo que ofrezca cada producto. El precio que vale es el que ves al hacer la compra.",
        ],
      },
      {
        titulo: "Cuándo recibís lo que compraste",
        parrafos: [
          "Los pagos se confirman a mano. Cuando confirmo que llegó el tuyo, el patrón o el curso queda habilitado en tu cuenta, en «Mis compras».",
          "El acceso es solo para tu cuenta y no tiene fecha de vencimiento. Los patrones se pueden descargar y llevan tu email como marca de agua.",
        ],
      },
      {
        titulo: "Uso personal",
        parrafos: [
          "Los patrones y los cursos son para tu uso personal. No se pueden revender, publicar ni compartir, ni enteros ni en partes. Tampoco se puede compartir la cuenta.",
        ],
      },
      {
        id: "devoluciones",
        titulo: "Arrepentimiento y devoluciones",
        parrafos: [
          "Tenés 10 días corridos para arrepentirte de la compra, sin dar explicaciones, siempre que no hayas abierto ni descargado lo que compraste. El plazo se cuenta desde que se habilita tu acceso. Se pide con el botón de arrepentimiento, que está al pie de todas las páginas, y se devuelve todo lo que pagaste.",
          "Una vez que abriste o descargaste el patrón o el curso, no hay devolución por arrepentimiento, porque el contenido digital ya fue usado (Disposición 954/2025, art. 3, y Código Civil y Comercial, art. 1116). El sitio registra la fecha de la primera vez que lo abrís y lo descargás.",
          "Esto no limita tus derechos si el producto tiene una falla.",
        ],
      },
      {
        titulo: "Si algo está mal",
        parrafos: [
          "Si el archivo no abre, está incompleto, un video no funciona o no es lo que decía la descripción, escribime, aunque ya lo hayas abierto. Podés elegir que lo arregle, que te dé otro producto equivalente o que te devuelva la plata.",
        ],
      },
      {
        titulo: "Cómo se devuelve la plata",
        parrafos: [
          "Por el mismo medio con el que pagaste y sin costo para vos. Al devolverla, el producto deja de estar disponible en tu cuenta.",
        ],
      },
      {
        titulo: "Consultas y reclamos",
        parrafos: [
          "Atiendo yo misma, por los medios que figuran en «Quién vende». Si no llegamos a un acuerdo, podés hacer tu reclamo ante Defensa del Consumidor.",
        ],
      },
      {
        titulo: "Cambios en estos términos",
        parrafos: ["Si cambian, los nuevos valen solo para las compras que hagas después. Las compras anteriores siguen con los términos que aceptaste."],
      },
      {
        titulo: "Ley que se aplica",
        parrafos: [
          "Se aplica la ley argentina. Si hay un juicio, podés iniciarlo en los tribunales de tu domicilio. Si vivís en otro país, conservás la protección que te dan las normas de consumo de tu país.",
          "Estos términos están en español, inglés e italiano. Si hay diferencias, vale la versión en español, salvo que la ley de tu país disponga otra cosa.",
        ],
      },
    ],
  },
  privacidad: {
    titulo: "Política de privacidad",
    bajada: "Qué datos tuyos guarda este sitio, para qué, y cómo pedir que se corrijan o se borren.",
    secciones: [
      {
        titulo: "Qué datos se guardan",
        parrafos: ["Solo los necesarios para que el sitio funcione:"],
        lista: [
          "Tu cuenta: email y, si lo cargás, tu nombre.",
          "Tus compras: producto, precio, forma de pago, fecha, la nota que dejes al avisar que pagaste y los términos que aceptaste.",
          "El uso de lo que compraste: la fecha de la primera vez que lo abrís y lo descargás.",
          "Novedades por email: tu dirección, si te suscribís.",
          "Pedidos de arrepentimiento: el email y el número de compra que escribas.",
          "Datos técnicos de la conexión, como la dirección IP, que los servicios que alojan el sitio procesan por seguridad.",
        ],
      },
      {
        titulo: "Lo que no se guarda",
        parrafos: ["El sitio no pide ni guarda datos de tarjetas ni claves bancarias. Los pagos se hacen en tu banco o en PayPal."],
      },
      {
        titulo: "Para qué se usan",
        parrafos: [
          "Para darte acceso a lo que compraste, confirmar pagos, responder consultas, atender devoluciones y reclamos, y mandarte novedades si las pediste. La fecha en que abrís una compra sirve para saber si corresponde una devolución y como constancia de entrega. Tu email aparece como marca de agua en los patrones que comprás.",
          "Tus datos no se venden ni se usan para publicidad de otros.",
        ],
      },
      {
        titulo: "Si no querés dar tus datos",
        parrafos: ["Podés recorrer el sitio sin dar ninguno. El email es obligatorio para comprar, porque sin él no puedo darte acceso; la nota del pago es opcional. Si el email está mal escrito, no vas a recibir los avisos."],
      },
      {
        titulo: "Con quién se comparten",
        parrafos: ["Con los servicios que hacen funcionar el sitio, solo para eso. Algunos guardan datos fuera de Argentina, por ejemplo en Estados Unidos:"],
        lista: [
          "Cloudflare: aloja el sitio, la base de datos y los archivos.",
          "Clerk: maneja las cuentas y el inicio de sesión.",
          "Resend: envía los emails.",
          "YouTube: muestra los videos. Recibe datos de tu conexión cuando abrís una página con un video.",
          "WhatsApp y PayPal: solo si elegís usarlos. Cada uno tiene su propia política.",
        ],
      },
      {
        titulo: "Cookies",
        parrafos: ["El sitio usa solo las cookies necesarias para mantener tu sesión iniciada. No usa cookies de publicidad ni de estadísticas. Los videos se muestran con la versión de YouTube que evita las cookies de seguimiento hasta que tocás reproducir."],
      },
      {
        titulo: "Cuánto tiempo se guardan",
        parrafos: ["Los datos de tu cuenta, mientras la tengas. Los de tus compras, mientras hagan falta para darte acceso y cumplir obligaciones legales. Tu suscripción a las novedades, hasta que te des de baja con el link que trae cada email."],
      },
      {
        titulo: "Tus derechos",
        parrafos: [
          "Podés pedir gratis ver tus datos, corregirlos, actualizarlos o borrarlos, por los medios que figuran en «Responsable de los datos». El acceso gratuito se puede pedir cada seis meses, o antes si tenés un interés legítimo (Ley 25.326, art. 14).",
        ],
      },
    ],
  },
};
