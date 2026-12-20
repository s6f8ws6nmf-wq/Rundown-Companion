#ifndef OutName
#define OutName "Rundown-Companion-Windows-Setup"
#endif
; Rundown Companion – Windows installer (Inno Setup 6). Built by .github/workflows/release.yml:
;   ISCC /DAppVersion=1.4.10 /DSrcDir=<packaged app> /DOutDir=out /DLangFile=<Slovak.isl or Czech.isl> build\windows.iss
; Per-user install (no admin): %LOCALAPPDATA%\Programs\Rundown Companion – the app updates itself there.
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#ifndef SrcDir
  #define SrcDir "..\stage\Rundown Companion"
#endif
#ifndef OutDir
  #define OutDir "..\out"
#endif
#ifndef LangFile
  #define LangFile "compiler:Default.isl"
#endif

[Setup]
AppId={{5C7E2A61-4B8D-4F0E-9A3C-2D6B1E8F7A40}
AppName=Rundown Companion
AppVersion={#AppVersion}
AppVerName=Rundown Companion {#AppVersion}
AppPublisher=CREATIVISION s. r. o.
AppPublisherURL=https://github.com/s6f8ws6nmf-wq/Rundown-Companion
DefaultDirName={localappdata}\Programs\Rundown Companion
DefaultGroupName=Rundown Companion
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
OutputDir={#OutDir}
OutputBaseFilename={#OutName}
SetupIconFile=icon.ico
UninstallDisplayIcon={app}\Rundown Companion.exe
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=yes
ChangesAssociations=yes

[Languages]
Name: "sk"; MessagesFile: "{#LangFile}"

[Tasks]
Name: "desktopicon"; Description: "Ikona na pracovnej ploche"; Flags: unchecked

[Files]
Source: "{#SrcDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\Rundown Companion"; Filename: "{app}\Rundown Companion.exe"
Name: "{autodesktop}\Rundown Companion"; Filename: "{app}\Rundown Companion.exe"; Tasks: desktopicon

[Registry]
Root: HKCU; Subkey: "Software\Classes\.rundown"; ValueType: string; ValueName: ""; ValueData: "RundownCompanion.Scenar"; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Scenar"; ValueType: string; ValueName: ""; ValueData: "Scenár Rundown Companion"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Scenar\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\Rundown Companion.exe,0"
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Scenar\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\Rundown Companion.exe"" ""%1"""

Root: HKCU; Subkey: "Software\Classes\.rundownlog"; ValueType: string; ValueName: ""; ValueData: "RundownCompanion.Log"; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Log"; ValueType: string; ValueName: ""; ValueData: "Scenár s logmi z výroby"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Log\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\Rundown Companion.exe,0"
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Log\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\Rundown Companion.exe"" ""%1"""

Root: HKCU; Subkey: "Software\Classes\.rundownlib"; ValueType: string; ValueName: ""; ValueData: "RundownCompanion.Kniznica"; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Kniznica"; ValueType: string; ValueName: ""; ValueData: "Knižnica Rundown Companion"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Kniznica\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\Rundown Companion.exe,0"
Root: HKCU; Subkey: "Software\Classes\RundownCompanion.Kniznica\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\Rundown Companion.exe"" ""%1"""

[Run]
Filename: "{app}\Rundown Companion.exe"; Description: "Spustiť Rundown Companion"; Flags: nowait postinstall skipifsilent
