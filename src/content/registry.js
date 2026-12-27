/**
 * Register definitions in deterministic sampling order. Numeric slots are local
 * to a catalogue, while references between catalogues use the stable id.
 * @template { { id: string } } T
 * @param {string} kind
 * @param {T[]} rows
 * @param {(row:T)=>boolean} valid
 */
export function register(kind, rows, valid) {
  const byId = new Map();
  const entries = rows.map((row, slot) => {
    if (!/^[a-z][a-z0-9-]*$/.test(row.id) || byId.has(row.id) || !valid(row))
      throw Error(kind + " invalid or duplicate id: " + row.id);
    const entry = Object.freeze({ ...row, slot });
    byId.set(row.id, entry);
    return entry;
  });
  if (!entries.length) throw Error(kind + " is empty");
  return Object.freeze({
    entries: Object.freeze(entries),
    get(/** @type {string} */ id) {
      const row = byId.get(id);
      if (!row) throw Error(kind + " missing: " + id);
      return row;
    },
  });
}
