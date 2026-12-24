param([ValidateSet("start","stop","check","start-redis")] [string]$Action="start", [switch]$NoBrowser)
$ErrorActionPreference="Stop"
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$base="http://127.0.0.1:18731/"
$pidPath="target\lab.pid"
function Test-MealLab {
    try {
        $identity=Invoke-RestMethod -Uri ($base+"api/ready") -TimeoutSec 2
        return ($identity -eq "meal-lab")
    } catch { return $false }
}
if($Action -eq "check"){
    if(!(Test-MealLab)){throw "Lab is offline."}
    Write-Output "Ready: $base"
    exit 0
}
if($Action -eq "stop"){
    if(!(Test-Path -LiteralPath $pidPath)){Write-Output "No lab PID recorded.";exit 0}
    $labId=[int](Get-Content -LiteralPath $pidPath -Raw)
    $proc=Get-CimInstance Win32_Process -Filter "ProcessId=$labId"
    if(!$proc){Write-Output "Lab is already stopped.";exit 0}
    if($proc.Name -ne "java.exe" -or $proc.CommandLine -notmatch 'target[/\\]backend-lab\.jar' -or
       !(Get-NetTCPConnection -OwningProcess $labId -LocalAddress 127.0.0.1 -LocalPort 18731 -State Listen -ErrorAction SilentlyContinue)){
        throw "PID does not match the lab. No process stopped."
    }
    Stop-Process -Id $labId
    Write-Output "Lab stopped."
    exit 0
}
if(!(Test-MealLab)){
    $localJdk=Join-Path $HOME ".jdks\openjdk-25.0.1"
    if(Test-Path -LiteralPath "$localJdk\bin\java.exe"){$env:JAVA_HOME=$localJdk}
    $java=if($env:JAVA_HOME){"$env:JAVA_HOME\bin\java.exe"}else{(Get-Command java.exe).Source}
    if(!(Test-Path -LiteralPath "target\backend-lab.jar")){
        & mvn.cmd -q package
        if($LASTEXITCODE -ne 0){throw "Maven build failed. Check JDK 21+ and dependencies."}
    }
    $arguments=@("-jar","target/backend-lab.jar")
    if($Action -eq 'start-redis'){$arguments+="--lab.redis=true"}
    $p=Start-Process -FilePath $java -ArgumentList $arguments -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -RedirectStandardOutput "target/lab.log" -RedirectStandardError "target/lab.err" -PassThru
    for($i=0;$i -lt 30;$i++){
        Start-Sleep -Milliseconds 500
        if($p.HasExited){throw "Java failed. See target/lab.log and target/lab.err."}
        if(Test-MealLab){break}
    }
    if(!(Test-MealLab)){throw "Startup timed out. See target/lab.log."}
    $p.Id | Set-Content -LiteralPath $pidPath -Encoding ascii
}elseif($Action -eq 'start-redis'){
    throw "Stop the lab before changing Redis mode."
}
Write-Output "Ready: $base"
if(!$NoBrowser){Start-Process -FilePath $base -WindowStyle Hidden}
