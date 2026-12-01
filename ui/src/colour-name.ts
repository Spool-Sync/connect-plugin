// A spool's colour name, as SpoolSync holds it beside the filament type.
// Spools of one material often differ by colour alone, so the places that
// name a spool show it too.

/**
 * The colour's name, undefined when there is none or the material's name
 * already says it, as in PLA Galaxy Black.
 */
export const colourNameOf = (
  materialName: string,
  colourName: string | undefined | null,
): string | undefined => {
  const name = colourName?.trim() ?? '';
  if (name === '') return undefined;

  return materialName.toLowerCase().includes(name.toLowerCase())
    ? undefined
    : name;
};

/** The material's name with its colour after it: PETG · Jet Black. */
export const withColourName = (
  materialName: string,
  colourName: string | undefined | null,
): string => {
  const colour = colourNameOf(materialName, colourName);

  return colour === undefined ? materialName : `${materialName} · ${colour}`;
};
