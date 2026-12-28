import type { RegistrationDraft } from '../../domain/registration-types';

export function parseRegistration(value: unknown): RegistrationDraft | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { eventId, affiliation, name, email, college, level, teamSize, teammates, studentId, teammateIds } = value as Record<string, unknown>;
  const validText = (entry: unknown, max: number): entry is string =>
    typeof entry === 'string' && entry.length <= max && !entry.includes('\0');
  if (!validText(eventId, 100) || !validText(name, 100) || !validText(email, 254) || !validText(college, 180) ||
      (affiliation !== 'external' && affiliation !== 'internal') || (level !== 'UG' && level !== 'PG') ||
      (affiliation === 'external' && (eventId !== '' || teamSize !== 1)) ||
      typeof teamSize !== 'number' || !Number.isInteger(teamSize) || teamSize < 1 || teamSize > 20 ||
      !Array.isArray(teammates) || teammates.length !== teamSize - 1 ||
      !teammates.every((member) => validText(member, 100)) ||
      !validText(studentId, 30) || !Array.isArray(teammateIds) ||
      teammateIds.length !== (affiliation === 'internal' ? teamSize - 1 : 0) ||
      !teammateIds.every((id) => validText(id, 30))) return null;

  return {
    eventId, affiliation, level, teamSize, name: name.trim(), email: email.trim(),
    college: affiliation === 'internal' ? 'Pondicherry University' : college.trim(),
    teammates: teammates.map((member: string) => member.trim()),
    studentId: affiliation === 'internal' ? studentId.trim() : '',
    teammateIds: affiliation === 'internal' ? teammateIds.map((id: string) => id.trim()) : [],
  };
}
