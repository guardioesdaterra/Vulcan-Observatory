// Single shared trigger for the command-center search palette: the header
// button, the mobile menu row and the Cmd/Ctrl+K listener all go through this.
// The palette component itself mounts only after the first request, so these
// counters are what every trigger talks to before it exists.
export function useCommandSearch() {
  const openReq = useState<number>('vo-cs-req', () => 0)
  const toggleReq = useState<number>('vo-cs-toggle', () => 0)
  const openQuery = useState<string>('vo-cs-open-query', () => '')
  const requestOpen = (query = '') => { openQuery.value = query; openReq.value++ }
  const requestToggle = () => { toggleReq.value++ }
  return { openReq, openQuery, toggleReq, requestOpen, requestToggle }
}
