// Σύνδεση ηλεκτρικού κλαβιέ μέσω USB (Web MIDI, Chrome). Καλεί onNote(midi) σε κάθε πάτημα πλήκτρου.
export async function connectMidi({ onNote, onStatus, asked }) {
  if (!navigator.requestMIDIAccess) { onStatus('unsupported'); return; }
  try {
    const access = await navigator.requestMIDIAccess();
    const hook = () => {
      let name = '';
      access.inputs.forEach(input => {
        input.onmidimessage = ev => {
          const [status, note, velocity] = ev.data;
          if ((status & 0xf0) === 0x90 && velocity > 0) onNote(note); // note-on
        };
        name = name || input.name || 'κλαβιέ';
      });
      onStatus(name ? 'connected' : 'none', name);
    };
    access.onstatechange = hook;
    hook();
  } catch (e) {
    onStatus(asked ? 'blocked' : 'ask');
  }
}
