"""Practice files for the API description, cloud setup and library lessons of the web applications chapter, used by make_practice.py.

Everything is made up and every credential is fake. The addresses end in .invalid, so they can never reach anything.
The risky versions are deliberately unsafe: they are only for scanning and must never be applied or deployed.
"""

NOTE = "Panda Test Web API and Cloud: made-up practice files for scanning only. Never apply or deploy them."

RISKY = {
    "api/openapi.yaml": "# " + NOTE + '''
openapi: 3.0.3
info:
  title: Panda Test Orders API
  version: "1.0"
servers:
  - url: http://orders.panda-test.invalid/v1?api_key=PandaTest-fake-key-4471
paths:
  /orders:
    get:
      summary: List orders
      responses:
        "200": { description: ok }
  /orders/{id}:
    delete:
      summary: Delete an order
      responses:
        "204": { description: deleted }
''',
    "cloud/main.tf": "# " + NOTE + '''
resource "aws_s3_bucket_acl" "reports" {
  bucket = "panda-test-reports"
  acl    = "public-read"
}

resource "aws_security_group_rule" "admin" {
  type              = "ingress"
  from_port         = 22
  to_port           = 22
  protocol          = "tcp"
  cidr_blocks       = ["0.0.0.0/0"]
  security_group_id = "sg-panda-test"
}

data "aws_iam_policy_document" "everything" {
  statement {
    actions   = ["*"]
    resources = ["*"]
  }
}
''',
    "cloud/deployment.yaml": "# " + NOTE + '''
apiVersion: apps/v1
kind: Deployment
metadata:
  name: panda-test-orders
spec:
  template:
    spec:
      containers:
        - name: orders
          image: panda-test/orders:latest
          securityContext:
            privileged: true
''',
}

FIXED = {
    "api/openapi.yaml": "# " + NOTE + '''
openapi: 3.0.3
info:
  title: Panda Test Orders API
  version: "1.0"
servers:
  - url: https://orders.panda-test.invalid/v1
security:
  - oauth: [orders.read]
components:
  securitySchemes:
    oauth:
      type: oauth2
      flows:
        clientCredentials:
          tokenUrl: https://login.panda-test.invalid/token
          scopes: { orders.read: read orders, orders.delete: delete own orders }
paths:
  /orders:
    get:
      summary: List orders
      responses:
        "200": { description: ok }
  /orders/{id}:
    delete:
      summary: Delete an order (only the caller's own order)
      security:
        - oauth: [orders.delete]
      responses:
        "204": { description: deleted }
''',
    "cloud/main.tf": "# " + NOTE + '''
resource "aws_s3_bucket_acl" "reports" {
  bucket = "panda-test-reports"
  acl    = "private"
}

resource "aws_security_group_rule" "admin" {
  type              = "ingress"
  from_port         = 22
  to_port           = 22
  protocol          = "tcp"
  cidr_blocks       = ["10.0.0.0/16"]
  security_group_id = "sg-panda-test"
}
''',
    "cloud/deployment.yaml": "# " + NOTE + '''
apiVersion: apps/v1
kind: Deployment
metadata:
  name: panda-test-orders
spec:
  template:
    spec:
      automountServiceAccountToken: false
      containers:
        - name: orders
          image: panda-test/orders:1.4.2
          securityContext:
            privileged: false
            runAsNonRoot: true
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: [ALL] }
            seccompProfile: { type: RuntimeDefault }
          resources:
            limits: { cpu: 500m, memory: 256Mi }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
''',
}

# Old public versions with well-known published flaws, so the optional library check has something to report.
LIBRARIES = {
    "libs/server.js": "// " + NOTE + "\nconst express = require(\"express\");\nconst app = express();\n",
    "libs/requirements.txt": "# " + NOTE + "\nflask==0.12.2\nrequests==2.19.1\npyyaml==5.3\n",
    "libs/go.mod": "module panda-test.invalid/libs\n\ngo 1.20\n\nrequire (\n\tgolang.org/x/crypto v0.0.0-20200622213623-75b288015ac9\n\tgithub.com/gin-gonic/gin v1.6.0\n)\n",
    "libs/Gemfile.lock": "GEM\n  remote: https://rubygems.org/\n  specs:\n    rails (5.2.0)\n    nokogiri (1.10.0)\n\nPLATFORMS\n  ruby\n\nDEPENDENCIES\n  rails\n  nokogiri\n",
    "libs/Cargo.lock": "version = 3\n\n[[package]]\nname = \"smallvec\"\nversion = \"0.6.9\"\nsource = \"registry+https://github.com/rust-lang/crates.io-index\"\n",
}


def build_api_cloud(fixed: bool) -> dict:
    return FIXED if fixed else RISKY


def build_libraries() -> dict:
    return LIBRARIES
