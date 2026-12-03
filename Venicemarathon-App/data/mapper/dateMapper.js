/** L'API envoie des microsecondes ; on garde les millisecondes, comprises par tous les moteurs JS. */
export const toDate = (iso) => (iso ? new Date(iso.replace(/(\.\d{3})\d+/, '$1')) : null);
