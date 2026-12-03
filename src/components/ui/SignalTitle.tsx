import styles from './SignalTitle.module.scss';

export function SignalTitle({ title }: { title: string }) {
  // Preserve the exact translated text, including whitespace and unspaced scripts.
  const boundary = title.search(/\s/u);
  const lead = boundary === -1 ? title : title.slice(0, boundary);

  return (
    <>
      <span className={styles.lead}>{lead}</span>
      {title.slice(lead.length)}
    </>
  );
}
