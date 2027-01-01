// Builds dos aplicativos do Observatório.
//
// Todos saem do release "apps" (rolling builds) do repositório do site:
// https://github.com/VulcanObservatory/Vulcan-Observatory/releases/tag/apps
// Se um dia o release mudar de lugar, é só trocar a base aqui.

const BASE = 'https://github.com/VulcanObservatory/Vulcan-Observatory/releases/download/apps/'

export interface AppBuild {
  id: 'windows' | 'linux' | 'android' | 'ios'
  icon: string
  name: string
  hint: string
  links: { label: string; url: string; note?: string }[]
}

export const appBuilds: AppBuild[] = [
  {
    id: 'windows',
    icon: '/instalar/windows.png',
    name: 'Windows',
    hint: 'Windows 10 ou mais novo',
    links: [{ label: '.exe', url: BASE + 'vulcan-windows-setup.exe', note: '1,1 MB' }],
  },
  {
    id: 'linux',
    icon: '/instalar/linux.png',
    name: 'Linux',
    hint: 'Roda sem instalar',
    links: [
      { label: '.AppImage', url: BASE + 'vulcan-linux.AppImage', note: '141 MB' },
      { label: '.deb', url: BASE + 'vulcan-linux.deb', note: '8,9 MB' },
    ],
  },
  {
    id: 'android',
    icon: '/instalar/android.png',
    name: 'Android',
    hint: 'Funciona sem internet depois de instalar',
    links: [{ label: '.apk', url: BASE + 'vulcao-app-1.1.0-offline.apk', note: '17,1 MB' }],
  },
  {
    id: 'ios',
    icon: '/instalar/ios.png',
    name: 'iPhone e iPad',
    hint: 'O .ipa precisa de TestFlight ou sideload para instalar',
    links: [{ label: '.ipa', url: BASE + 'vulcan-ios.ipa', note: '176 KB' }],
  },
]
