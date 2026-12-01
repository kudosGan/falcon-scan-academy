"""The Power Automate practice solutions (chapter 6), used by make_practice.py. Everything is made up; every credential is fake.

panda-test-power-automate-risky.zip   two order flows with deliberate mistakes
panda-test-power-automate-fixed.zip   the same flows corrected

The flow names and step names match, so adding the fixed file to the same application replaces the risky flows and the
next scan shows what was fixed.
"""
import json

API = "/providers/Microsoft.PowerApps/apis/"


def connector(api: str, operation: str, parameters: dict) -> dict:
    return {"type": "OpenApiConnection",
            "inputs": {"host": {"apiId": API + api, "connectionName": api, "operationId": operation}, "parameters": parameters}}


def after(step: str, *states: str) -> dict:
    return {step: list(states or ["Succeeded"])}


def send_order(fixed: bool) -> dict:
    call = {"type": "Http", "inputs": {"method": "POST",
                                       "uri": ("https" if fixed else "http") + "://partner.example.com/api/orders",
                                       "body": "@triggerBody()"}, "runAfter": {}}
    if fixed:
        call["inputs"]["authentication"] = {"type": "ActiveDirectoryOAuth", "tenant": "@parameters('TenantId')",
                                            "audience": "https://partner.example.com", "clientId": "@parameters('ClientId')",
                                            "secret": "@parameters('PartnerSecret')"}
        call["runtimeConfiguration"] = {"secureData": {"properties": ["inputs", "outputs"]}}
    else:
        call["inputs"]["headers"] = {"Authorization": "Bearer practice-only-4f8a2c91d7"}
    stop = {"type": "Terminate", "runAfter": after("Send_to_partner", "Failed"),
            "inputs": {"runStatus": "Failed", "runError": {"code": "PartnerCallFailed", "message": "The order was not sent."}}
            if fixed else {"runStatus": "Succeeded"}}
    return {"triggers": {"When_an_order_arrives": {"type": "Request", "kind": "Http",
                                                   "inputs": {"schema": {}, "triggerAuthenticationType": "Tenant" if fixed else "All"}}},
            "actions": {"Send_to_partner": call, "Stop_if_it_failed": stop}}


def weekly_report(fixed: bool) -> dict:
    actions = {"Get_orders": {**connector("shared_sharepointonline", "GetItems",
                                          {"dataset": "https://contoso.example.com/sites/orders", "table": "Orders"}), "runAfter": {}}}
    mail = {"emailMessage/To": "orders-team@contoso.com" if fixed else "orders.backup@gmail.com",
            "emailMessage/Subject": "Weekly orders", "emailMessage/Body": "@{body('Get_orders')}"}
    actions["Email_the_report"] = {**connector("shared_office365", "SendEmailV2", mail), "runAfter": after("Get_orders")}
    if not fixed:
        actions["Copy_to_Dropbox"] = {**connector("shared_dropbox", "CreateFile",
                                                  {"folderPath": "/orders", "name": "orders.json", "body": "@{body('Get_orders')}"}),
                                      "runAfter": after("Email_the_report")}
    return {"triggers": {"Every_Monday": {"type": "Recurrence", "recurrence": {"frequency": "Week", "interval": 1}}}, "actions": actions}


FLOWS = (("send-order", "Send order to partner", send_order), ("weekly-report", "Weekly order report", weekly_report))


def build_flows(fixed: bool) -> dict:
    workflows, files = [], {}
    for key, name, definition in FLOWS:
        path = f"Workflows/{key}.json"
        files[path] = json.dumps({"properties": {"definition": definition(fixed)}}, indent=2)
        workflows.append(f'<Workflow Name="{name}"><JsonFileName>/{path}</JsonFileName><StateCode>1</StateCode></Workflow>')
    files["solution.xml"] = ("<ImportExportXml><SolutionManifest><UniqueName>OrdersDemo</UniqueName>"
                             f"<Version>1.0.0.{2 if fixed else 1}</Version><Managed>0</Managed></SolutionManifest></ImportExportXml>")
    files["customizations.xml"] = f"<ImportExportXml><Workflows>{''.join(workflows)}</Workflows></ImportExportXml>"
    return files
