import { PlantType, DiagnosisResponse } from '../types';

export interface LibraryEntry {
  plantType: PlantType;
  details: DiagnosisResponse;
}

export const diseaseLibraryData: LibraryEntry[] = [
  // Maíz
  {
    plantType: PlantType.Maiz,
    details: {
      enfermedad: "Roya Común del Maíz (Puccinia sorghi)",
      diagnostico: "Se caracteriza por la aparición de pústulas pequeñas, ovaladas o alargadas, de color canela a marrón rojizo en ambas superficies de las hojas. Las pústulas se rompen y liberan un polvo de esporas de color óxido.",
      tratamiento: [
        "Usar híbridos de maíz resistentes.",
        "Aplicar fungicidas foliares si la enfermedad aparece temprano y las condiciones son favorables para su desarrollo.",
        "Rotación de cultivos para reducir el inóculo en el campo."
      ]
    },
  },
  {
    plantType: PlantType.Maiz,
    details: {
      enfermedad: "Tizón de la Hoja por Helminthosporium (Exserohilum turcicum)",
      diagnostico: "Lesiones grandes, elípticas, de color grisáceo a canela en las hojas inferiores, que pueden llegar a medir hasta 15 cm. Las lesiones se extienden y pueden unirse, causando la muerte del tejido foliar.",
      tratamiento: [
        "Plantar híbridos resistentes o tolerantes.",
        "Labranza profunda para enterrar los residuos de cultivos infectados.",
        "Aplicación de fungicidas preventivos en etapas tempranas de la infección."
      ]
    },
  },
  {
    plantType: PlantType.Maiz,
    details: {
      enfermedad: "Carbón Común del Maíz (Ustilago maydis)",
      diagnostico: "Formación de agallas o tumores grandes y carnosos en cualquier parte de la planta (mazorcas, tallos, hojas). Inicialmente son de color blanco plateado y luego se oscurecen y se rompen, liberando una masa de esporas negras.",
      tratamiento: [
        "Evitar heridas en las plantas durante las labores de cultivo.",
        "Eliminar y destruir las agallas antes de que liberen las esporas.",
        "Mantener una fertilización balanceada, especialmente de nitrógeno."
      ]
    },
  },
  {
    plantType: PlantType.Maiz,
    details: {
      enfermedad: "Mancha Gris de la Hoja (Cercospora zeae-maydis)",
      diagnostico: "Lesiones rectangulares, de color marrón a gris, que se desarrollan entre las nervaduras de las hojas. Con el tiempo, las lesiones se alargan y pueden coalescer, cubriendo grandes áreas de la hoja.",
      tratamiento: [
        "Utilizar híbridos con resistencia genética.",
        "Practicar la rotación de cultivos y la labranza para reducir los residuos infectados.",
        "Aplicar fungicidas a base de estrobilurinas o triazoles cuando sea necesario."
      ]
    },
  },
  // Maní
  {
    plantType: PlantType.Mani,
    details: {
      enfermedad: "Viruela o Mancha Foliar Temprana (Cercospora arachidicola)",
      diagnostico: "Manchas circulares de color marrón a negro en las hojas, a menudo rodeadas por un halo amarillo. Las manchas aparecen primero en las hojas más viejas.",
      tratamiento: [
        "Uso de variedades resistentes.",
        "Aplicación programada de fungicidas (clorotalonil, tebuconazol) a partir de los 30-40 días después de la siembra.",
        "Rotación de cultivos y eliminación de plantas voluntarias."
      ]
    },
  },
  {
    plantType: PlantType.Mani,
    details: {
      enfermedad: "Viruela o Mancha Foliar Tardía (Cercosporidium personatum)",
      diagnostico: "Manchas de color marrón oscuro a negro, generalmente sin un halo amarillo claro. Aparecen más tarde en el ciclo del cultivo y pueden causar una defoliación severa.",
      tratamiento: [
        "Mismas prácticas que para la viruela temprana: variedades resistentes y fungicidas.",
        "Monitoreo constante del cultivo para detectar la aparición de la enfermedad.",
        "Cosecha oportuna para evitar pérdidas."
      ]
    },
  },
  {
    plantType: PlantType.Mani,
    details: {
      enfermedad: "Tizón del Tallo y de la Vaina (Sclerotium rolfsii)",
      diagnostico: "Marchitez repentina de las ramas o de toda la planta. En la base del tallo, cerca del suelo, se observa un moho blanco algodonoso con pequeñas estructuras redondas (esclerocios) de color marrón claro a oscuro, parecidas a semillas de mostaza.",
      tratamiento: [
        "Rotación de cultivos con gramíneas por varios años.",
        "Labranza profunda para enterrar los esclerocios.",
        "Aplicación de fungicidas en la base de las plantas.",
        "Evitar el exceso de humedad en el suelo."
      ]
    },
  },
  {
    plantType: PlantType.Mani,
    details: {
      enfermedad: "Carbón del Maní (Thecaphora frezii)",
      diagnostico: "Los granos dentro de la vaina son reemplazados por una masa de polvo negro (esporas). Externamente, las vainas pueden parecer normales o ligeramente deformadas. La enfermedad solo es visible al abrir las vainas.",
      tratamiento: [
        "Uso de variedades resistentes es el método más efectivo.",
        "Limpieza exhaustiva de la maquinaria agrícola para no diseminar esporas.",
        "Rotación de cultivos por al menos 3 años."
      ]
    },
  }
];