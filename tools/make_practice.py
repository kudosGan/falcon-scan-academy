"""Builds the practice solutions. Everything in them is made up, and every credential is fake.

    python tools/make_practice.py

They are written to public/practice/.

practice/panda-test-model-driven-risky.zip   a claims app with deliberate mistakes
practice/panda-test-model-driven-fixed.zip   the same app with the mistakes corrected

Both use the same solution name, so adding the fixed one to the same application in Falcon Scan replaces the risky one
and the next scan shows what was fixed.
"""
import json
import pathlib
import zipfile

from make_practice_flows import build_flows
from make_practice_platforms import build_single_files, build_uipath
from make_practice_web import build_web
from make_practice_cloud import build_api_cloud, build_libraries
from make_practice_languages import build_benchmarks, build_languages, build_rpa

OUT = pathlib.Path(__file__).resolve().parents[1] / "public" / "practice"

RISKY_SCRIPT = '''function onLoad(executionContext) {
  var apiKey = "Zq8mK2vXp9Lr4TnB7wYc";
  var name = Xrm.Page.getAttribute("new_name").getValue();
  document.getElementById("note").innerHTML = name;
  eval(name);
  localStorage.setItem("authToken", name);
  window.parent.postMessage({ claim: name }, "*");
  fetch("https://api.example-partner.net/claims", { headers: { "x-api-key": apiKey } });
  var legacy = "http://rates.example-partner.net/today";
}
'''
FIXED_SCRIPT = '''function onLoad(executionContext) {
  var formContext = executionContext.getFormContext();
  var name = formContext.getAttribute("new_name").getValue();
  formContext.ui.setFormNotification("Claim: " + name, "INFO", "claimName");
}
'''
CLEAN_SCRIPT = '''function onChange(executionContext) {
  var formContext = executionContext.getFormContext();
  formContext.getAttribute("new_name").setSubmitMode("always");
}
'''


def role(number, name, privileges):
    rows = "".join(f'<RolePrivilege name="{n}" level="{level}" />' for n, level in privileges)
    return f'<Role id="{{{number:08d}-0000-4000-8000-000000000000}}" name="{name}"><RolePrivileges>{rows}</RolePrivileges></Role>'


def column(name, label, type_="nvarchar", secured=0):
    return (f'<attribute PhysicalName="{name}"><Type>{type_}</Type><Name>{name}</Name><IsSecured>{secured}</IsSecured>'
            f'<displaynames><displayname description="{label}" languagecode="1033" /></displaynames></attribute>')


def build(fixed: bool) -> dict:
    columns = [
        column("new_dateofbirth", "Date of birth", "datetime", secured=1 if fixed else 0),
        column("new_bankaccount_secured", "Bank account", secured=1),
        column("new_business", "Business"),
        column("new_description", "Description", "ntext"),
    ]
    if not fixed:
        columns += [column("new_portalpassword", "Portal password"), column("new_passwordexpirydate", "Password expiry date", "datetime")]

    level = "Local" if fixed else "Global"
    roles = [role(1, "Claims Clerk", [("prvReadnew_claim", "Local"), ("prvWritenew_claim", level), ("prvDeletenew_claim", level), ("prvWriteContact", "Basic")]),
             role(2, "Claims Reader", [("prvReadnew_claim", "Global")]),
             role(3, "Claims Admin", [("prvReadnew_claim", "Global")] if fixed else [("prvWriteRole", "Global"), ("prvCreateWebResource", "Global"), ("prvBulkDelete", "Global")])]
    if not fixed:
        roles.append(role(4, "Integration Delegate", [("prvActOnBehalfOfAnotherUser", "Global")]))

    app_roles = '<AppModuleRoleMaps><Role id="{00000001-0000-4000-8000-000000000000}" /></AppModuleRoleMaps>' if fixed else ""

    web = {"new_/scripts/claimform.js": FIXED_SCRIPT if fixed else RISKY_SCRIPT, "new_/scripts/clean.js": CLEAN_SCRIPT}
    if not fixed:
        web["new_/lib/jquery.js"] = "/*! jQuery v1.12.4 | (c) jQuery Foundation */\n/* shortened practice copy, not the real library */\n"
    web_xml = "".join(f"<WebResource><Name>{name}</Name><WebResourceType>3</WebResourceType><FileName>/WebResources/file{i}</FileName></WebResource>"
                      for i, name in enumerate(web))

    impersonation = "" if fixed else "<ImpersonatingUserId>{2f1c9a40-0000-4000-8000-000000000001}</ImpersonatingUserId>"
    configuration = "retries=3" if fixed else 'endpoint=https://sync.example-partner.net;client_secret="Hn5tR8qWm3Kd9VxLp2Ja"'

    customizations = f'''<ImportExportXml>
<Entities><Entity><Name LocalizedName="Claim">new_claim</Name><EntityInfo><entity Name="new_claim">
<attributes>{"".join(columns)}</attributes><IsAuditEnabled>{1 if fixed else 0}</IsAuditEnabled></entity></EntityInfo></Entity></Entities>
<Roles>{"".join(roles)}</Roles>
<AppModules><AppModule><UniqueName>new_claimsapp</UniqueName><AppModuleComponents><AppModuleComponent type="1" schemaName="new_claim" /></AppModuleComponents>{app_roles}
<LocalizedNames><LocalizedName description="Claims App" languagecode="1033" /></LocalizedNames></AppModule></AppModules>
<WebResources>{web_xml}</WebResources>
<SolutionPluginAssemblies><PluginAssembly FullName="Claims.Plugins, Version=1.0.0.0"><IsolationMode>{2 if fixed else 1}</IsolationMode></PluginAssembly></SolutionPluginAssemblies>
<SdkMessageProcessingSteps><SdkMessageProcessingStep Name="Claims.Plugins.Sync: Create of new_claim">
<PluginTypeName>Claims.Plugins.Sync</PluginTypeName>{impersonation}<Configuration>{configuration}</Configuration>
</SdkMessageProcessingStep></SdkMessageProcessingSteps>
</ImportExportXml>'''

    # A secret-type variable keeps its value in a key vault, so nothing is typed into the solution.
    kind, default = ("100000005", "") if fixed else ("100000000", "<defaultvalue>Tg6yP1sNf4Bz8QcMe7Ru</defaultvalue>")
    files = {
        "solution.xml": "<ImportExportXml><SolutionManifest><UniqueName>ClaimsDemo</UniqueName>"
                        + ("<Publisher><UniqueName>pandatestclaims</UniqueName></Publisher>" if fixed else "")
                        +
                        f"<Version>1.0.0.{5 if fixed else 4}</Version><Managed>0</Managed></SolutionManifest></ImportExportXml>",
        "customizations.xml": customizations,
        **{f"WebResources/file{i}": text for i, text in enumerate(web.values())},
        "environmentvariabledefinitions/new_RatesApiKey/environmentvariabledefinition.xml":
            f'<environmentvariabledefinition schemaname="new_RatesApiKey">{default}<type>{kind}</type></environmentvariabledefinition>',
    }
    if not fixed:
        files["environmentvariabledefinitions/new_RatesApiKey/environmentvariablevalues.json"] = json.dumps(
            {"environmentvariablevalues": {"environmentvariablevalue": {"schemaname": "new_RatesApiKey", "value": "Tg6yP1sNf4Bz8QcMe7Ru"}}})
    return files


def write(path: pathlib.Path, files: dict):
    with zipfile.ZipFile(path, "w") as z:
        for name, text in files.items():
            z.writestr(zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0)), text, zipfile.ZIP_DEFLATED)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    write(OUT / "panda-test-model-driven-risky.zip", build(fixed=False))
    write(OUT / "panda-test-model-driven-fixed.zip", build(fixed=True))
    write(OUT / "panda-test-power-automate-risky.zip", build_flows(fixed=False))
    write(OUT / "panda-test-power-automate-fixed.zip", build_flows(fixed=True))
    write(OUT / "panda-test-uipath-risky.zip", build_uipath(fixed=False))
    write(OUT / "panda-test-uipath-fixed.zip", build_uipath(fixed=True))
    write(OUT / "panda-test-web-shop-risky.zip", build_web(fixed=False))
    write(OUT / "panda-test-web-shop-fixed.zip", build_web(fixed=True))
    write(OUT / "panda-test-web-api-cloud-risky.zip", build_api_cloud(fixed=False))
    write(OUT / "panda-test-web-api-cloud-fixed.zip", build_api_cloud(fixed=True))
    write(OUT / "panda-test-web-libraries.zip", build_libraries())
    for kind in ("risky", "fixed"):
        for lang, files in build_languages(kind).items():
            write(OUT / f"panda-test-web-{lang}-{kind}.zip", files)
        write(OUT / f"panda-test-web-benchmarks-{kind}.zip", build_benchmarks(kind))
        for name, text in build_rpa(kind).items():
            (OUT / kind).mkdir(parents=True, exist_ok=True)
            (OUT / kind / name).write_text(text, encoding="utf-8", newline="\n")
    for name, text in build_single_files().items():
        (OUT / name).parent.mkdir(parents=True, exist_ok=True)
        (OUT / name).write_text(text, encoding="utf-8", newline="\n")
    print("practice files written")
