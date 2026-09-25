@echo off
rem Renders every pass of the three CGI cases into assets\cgi-cases\render\<scene>-<pass>\ (resumable).
set B="C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
set D=%~dp0
set R=%D%render
for %%S in (product logo space) do (
  %B% -b "%D%cgi-cases.blend" -P "%D%render_case.py" -- %%S wire 1 60 "%R%\%%S-wire"
  %B% -b "%D%cgi-cases.blend" -P "%D%render_case.py" -- %%S wire 168 192 "%R%\%%S-wire"
  %B% -b "%D%cgi-cases.blend" -P "%D%render_case.py" -- %%S clay 48 102 "%R%\%%S-clay"
)
for %%S in (product logo space) do (
  %B% -b "%D%cgi-cases.blend" -P "%D%render_case.py" -- %%S final 1 192 "%R%\%%S-final"
)
echo ALLDONE > "%R%\done.txt"
