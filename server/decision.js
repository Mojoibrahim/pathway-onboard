export function recommend(input) {
  const { documentation, location, duration, localEntity } = input;
  const requiresLegal = documentation === 'pending' || documentation === 'renewal' ||
    location === 'cross-border' || !localEntity;
  let contract;
  if (location === 'cross-border' || !localEntity) {
    contract = 'Employer of Record / Host Partner';
  } else if (duration === 'fellowship') {
    contract = 'Fixed-Term Fellowship';
  } else if (duration === 'project') {
    contract = 'Independent Contractor';
  } else {
    contract = 'Standard Local Employment';
  }
  if (documentation === 'asylum' || documentation === 'pending' || documentation === 'renewal') {
    return {
      contract,
      requiresLegal: true,
      escalation: 'Pause work authorization assumptions and request a 48-hour legal triage before confirming start date or contract.',
      forms: ['Identity document review', 'Work-authorization evidence check', 'Employer compliance matrix', 'Legal triage note', 'KRA PIN and payroll setup (after clearance)'],
    };
  }
  return {
    contract,
    requiresLegal,
    escalation: requiresLegal ? 'Request a 48-hour legal triage to confirm host / cross-border structure and local requirements.' : 'No immediate escalation indicated. Verify documents and current local requirements before work begins.',
    forms: ['Candidate identity and work-authorization check', 'Employer compliance matrix', 'Written engagement agreement', 'KRA PIN and payroll setup', 'Payment channel KYC verification'],
  };
}
