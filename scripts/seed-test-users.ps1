<#
.SYNOPSIS
  Test personas for the LOCAL MetaBuilder stack. Safe to re-run.
.DESCRIPTION
  No switch: creates the users, their logins and sample data through DBAL.
  -Vault:    lists every account under "Main metabuilder frontend" in the
             vault (http://localhost:4100), using secrets/vault.env.
  Test passwords follow the seed convention: <username>-Demo1!
#>
param([switch]$Vault)
$ErrorActionPreference = 'Stop'

$dbal = 'http://localhost:8080/api/dbal'
$vaultUrl = 'http://localhost:4100'
$tenant = 'system'

# Accounts already created by the DBAL bootstrap seed
$builtIn = [ordered]@{
  supergod = 'supergod'; god = 'god'; admin = 'admin'
  moderator = 'moderator'; demo = 'user'; testuser = 'user'
}

# New personas. threads = forum threads started, replies = forum replies,
# projects = owned projects
$personas = @(
  @{ u='qa_newbie'; role='user'; bio='Newbie: just signed up, empty workspace'
     threads=@('Hello, where do I start?'); replies=@(); projects=@() }
  @{ u='qa_poweruser'; role='user'; bio='Power user: many projects and posts'
     threads=@('Bulk editing pages','Keyboard shortcut wishlist',
               'Sharing workflows between projects')
     replies=@('I use a workflow for that.')
     projects=@('active:Storefront','active:Support Desk','draft:Mobile App',
                'archived:Old Landing Page') }
  @{ u='qa_returning'; role='user'; bio='Returning user: back after months away'
     threads=@(); replies=@('What changed since my last visit?')
     projects=@('archived:Newsletter Tool') }
  @{ u='qa_accessibility'; role='user'; bio='Keyboard and screen reader user'
     threads=@('Focus order in the page builder'); replies=@()
     projects=@('draft:Reading List') }
  @{ u='qa_moderator'; role='moderator'; bio='Forum moderator'
     threads=@('Community guidelines')
     replies=@('Please keep this thread on topic.'); projects=@() }
  @{ u='qa_admin'; role='admin'; bio='Community admin: users and settings'
     threads=@('Planned maintenance'); replies=@()
     projects=@('active:Member Directory') }
  @{ u='qa_god'; role='god'; bio='App builder: pages and workflows'
     threads=@('Showcase: my booking site'); replies=@()
     projects=@('active:Booking Site','draft:Inventory Tracker') }
)

function Invoke-Api($method, $url, $body, $headers, $type='application/json') {
  for ($try = 0; $try -lt 4; $try++) {
    try {
      $a = @{ Method=$method; Uri=$url; UseBasicParsing=$true; Headers=$headers }
      if ($null -ne $body) { $a.Body = $body; $a.ContentType = $type }
      $r = Invoke-WebRequest @a
      return @{ code=[int]$r.StatusCode; body=$r.Content }
    } catch {
      $resp = $_.Exception.Response
      if (-not $resp) { throw }
      $code = [int]$resp.StatusCode
      if ($code -ne 429) { return @{ code=$code; body="$($_.ErrorDetails)" } }
      Write-Host '  rate limited, waiting 61s'; Start-Sleep 61
    }
  }
  throw "Still rate limited: $url"
}

if ($Vault) {
  $envFile = Join-Path $PSScriptRoot '..\..\jenkins\secrets\vault.env'
  $line = Get-Content $envFile | Where-Object { $_ -like 'VAULT_MASTER_PASSWORD=*' }
  $login = Invoke-Api Post "$vaultUrl/api/login" `
    (@{ password = ($line -split '=', 2)[1].Trim() } | ConvertTo-Json) @{}
  if ($login.code -ne 200) { throw "Vault login failed ($($login.code))" }
  $h = @{ 'X-Vault-Token' = ($login.body | ConvertFrom-Json).token }
  $service = 'Main metabuilder frontend'
  $have = ((Invoke-Api Get "$vaultUrl/api/targets" $null $h).body |
    ConvertFrom-Json).frontends |
    Where-Object { $_.service_name -eq $service } | ForEach-Object username
  $all = @($builtIn.Keys | ForEach-Object { @{ u=$_; role=$builtIn[$_] } }) +
    $personas
  foreach ($p in $all) {
    if ($have -contains $p.u) { "exists  $($p.u)"; continue }
    $entry = @{ section='frontends'; group='metabuilder'; service_name=$service
      username=$p.u; badge=$p.role; password="$($p.u)-Demo1!"
      app_url='http://localhost:8080/app' } | ConvertTo-Json
    $r = Invoke-Api Post "$vaultUrl/api/custom" $entry $h
    if ($r.code -ne 201) { throw "Vault rejected $($p.u): $($r.code) $($r.body)" }
    "added   $($p.u) ($($p.role))"
  }
  $null = Invoke-Api Post "$vaultUrl/api/logout" '{}' $h
  return
}

$token = (docker exec metabuilder-dbal printenv DBAL_ADMIN_TOKEN).Trim()
$h = @{ Authorization = "Bearer $token" }
$now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()

function Add-Row($path, $row) {
  $r = Invoke-Api Post "$dbal/$tenant/$path" ($row | ConvertTo-Json) $h
  if ($r.code -in 200, 201) { return }
  if ($r.code -eq 409) { return }
  Write-Warning "$path $($row.id): $($r.code) $($r.body)"
}

$category = 'qa_cat_general'
Add-Row 'packages/ForumCategory' @{ id=$category; tenantId=$tenant
  name='QA Lounge'; description='Test data'; icon='forum'; slug='qa-lounge'
  sortOrder=0; createdAt=$now }
$firstThread = 'qa_thread_qa_newbie_1'

foreach ($p in $personas) {
  $u = $p.u; $id = "user_$u"; $email = "$u@metabuilder.local"
  Add-Row 'core/User' @{ id=$id; username=$u; email=$email; role=$p.role
    bio=$p.bio; createdAt=$now; tenantId=$tenant }
  $c = Invoke-Api Post "$dbal/admin/credentials" (@{ username=$u
    password="$u-Demo1!"; tenantId=$tenant; email=$email } | ConvertTo-Json) $h
  if ($c.code -notin 200, 201) { throw "Login for ${u}: $($c.code) $($c.body)" }
  $i = 0
  foreach ($title in $p.threads) {
    $i++
    Add-Row 'packages/ForumThread' @{ id="qa_thread_${u}_$i"; tenantId=$tenant
      categoryId=$category; authorId=$id; title=$title
      content="Test data: $title"; slug="$u-$i"; isPinned=$false
      isLocked=$false; viewCount=0; replyCount=0
      createdAt=$now - $i * 3600000; updatedAt=$now }
  }
  $i = 0
  foreach ($text in $p.replies) {
    $i++
    Add-Row 'packages/ForumPost' @{ id="qa_post_${u}_$i"; tenantId=$tenant
      threadId=$firstThread; authorId=$id; content=$text; likes=0
      isEdited=$false; createdAt=$now }
  }
  $i = 0
  foreach ($pr in $p.projects) {
    $status, $name = $pr -split ':', 2; $i++
    Add-Row 'codeforge/Project' @{ id="qa_proj_${u}_$i"; tenantId=$tenant
      name=$name; description="Test project for $u"; version='1.0.0'
      status=$status; createdBy=$id; createdAt=$now; updatedAt=$now }
  }
  "seeded  $u ($($p.role)): $($p.threads.Count) threads, " +
    "$($p.replies.Count) replies, $($p.projects.Count) projects"
}
