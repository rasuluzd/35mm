@echo off
rem Renders the three hero camera moves (hero_cameras.py) from cgi-hero.blend into render\<scene>-hero\ (resumable).
set B="C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
set D=%~dp0
set R=%D%render
%B% -b "%D%cgi-hero.blend" -P "%D%render_shot.py" -- logo Hero-Low 97 192 "%R%\logo-hero"
%B% -b "%D%cgi-hero.blend" -P "%D%render_shot.py" -- product Hero-Macro 81 176 "%R%\product-hero"
%B% -b "%D%cgi-hero.blend" -P "%D%render_shot.py" -- space Hero-Drift 97 192 "%R%\space-hero"
echo HERODONE > "%R%\hero-done.txt"
