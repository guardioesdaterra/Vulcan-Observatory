// Single shared trigger for the command-center search palette: the header
// button, the mobile menu row and the Cmd/Ctrl+K listener all go through this.
export function useCommandSearch() {
  const openReq = useState<number>('vo-cs-req', () => 0)
  const requestOpen = () => { openReq.value++ }
  return { openReq, requestOpen }
}
