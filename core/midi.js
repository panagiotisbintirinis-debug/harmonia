// Σύνδεση ηλεκτρικού κλαβιέ μέσω USB (Web MIDI, Chrome).
// onNote(midi, δύναμη) σε κάθε πάτημα · onNoteOff(midi) όταν αφήνεις το πλήκτρο · onPedal(πατημένο) για το πεντάλ.
const NOTE_ON = 0x90, NOTE_OFF = 0x80, CONTROL = 0xb0, SUSTAIN = 64; // MIDI 1.0: μηνύματα και ελεγκτής πεντάλ

export async function connectMidi({ onNote, onNoteOff = () => {}, onPedal = () => {}, onStatus, asked }) {
  if (!navigator.requestMIDIAccess) { onStatus('unsupported'); return; }
  try {
    const access = await navigator.requestMIDIAccess();
    const hook = () => {
      let name = '';
      access.inputs.forEach(input => {
        input.onmidimessage = ev => {
          const [status, a, b] = ev.data, kind = status & 0xf0;
          if (kind === NOTE_ON && b > 0) onNote(a, b);
          else if (kind === NOTE_OFF || (kind === NOTE_ON && b === 0)) onNoteOff(a); // πολλά κλαβιέ στέλνουν «πάτημα με δύναμη 0»
          else if (kind === CONTROL && a === SUSTAIN) onPedal(b >= 64);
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
