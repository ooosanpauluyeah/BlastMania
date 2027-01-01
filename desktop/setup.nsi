; The Windows installer: for the current user only, no administrator rights, shortcuts and an entry in "Apps"
Unicode true
!include MUI2.nsh
!define NAME "BLAST MANIA"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\BLAST MANIA"
Name "${NAME}"
OutFile "${OUT}"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
InstallDir "$LOCALAPPDATA\Programs\BLAST MANIA"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1049 "ProductName" "${NAME}"
VIAddVersionKey /LANG=1049 "FileDescription" "${NAME}"
VIAddVersionKey /LANG=1049 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1049 "LegalCopyright" ""
!define MUI_ICON "${ART}/icon.ico"
!define MUI_UNICON "${ART}/icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${ART}/side.bmp"
!define MUI_WELCOMEPAGE_TITLE "BLAST MANIA ${VER}"
!define MUI_WELCOMEPAGE_TEXT "Сейчас игра установится на этот компьютер. Ярлыки появятся на рабочем столе и в меню «Пуск».$\r$\n$\r$\nЕсли игра уже установлена, она обновится, а сохранения останутся."
!define MUI_FINISHPAGE_TITLE "Готово"
!define MUI_FINISHPAGE_TEXT "Игра установлена. Интернет ей не нужен.$\r$\n$\r$\nF11 переключает окно и полный экран."
!define MUI_FINISHPAGE_RUN "$INSTDIR\BLAST MANIA.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Запустить игру"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"

!macro CLOSEGAME ; asks a running game to close, so it saves first
  nsExec::Exec 'taskkill /IM "BLAST MANIA.exe"'
  Pop $0
  StrCmp $0 0 0 +2
  Sleep 2500
!macroend

Function .onInit
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\BLAST MANIA" ; always its own folder: an update and the uninstaller clear it
FunctionEnd

Section
  !insertmacro CLOSEGAME
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\uninstall.exe"
  CreateShortcut "$SMPROGRAMS\BLAST MANIA.lnk" "$INSTDIR\BLAST MANIA.exe"
  CreateShortcut "$DESKTOP\BLAST MANIA.lnk" "$INSTDIR\BLAST MANIA.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${NAME}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${KEY}" "Publisher" "${NAME}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\BLAST MANIA.exe"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${KEY}" "QuietUninstallString" '"$INSTDIR\uninstall.exe" /S'
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" ${KB}
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Function un.onInit
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\BLAST MANIA"
FunctionEnd

Section "Uninstall" ; the saves in %APPDATA%\BLAST MANIA stay
  !insertmacro CLOSEGAME
  Delete "$DESKTOP\BLAST MANIA.lnk"
  Delete "$SMPROGRAMS\BLAST MANIA.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
