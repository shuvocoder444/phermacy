import os
import re
import sys
import django

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "pharmacy_saas.settings")
django.setup()

from django.test import Client
from django.test.utils import override_settings
from django.conf import settings
settings.ALLOWED_HOSTS = list(settings.ALLOWED_HOSTS) + ["testserver", "localhost"]
from django.contrib.auth.models import User
from core.models import Tenant
from customers.models import Customer

client = Client()
user = User.objects.filter(is_superuser=True).first()
assert user, "No superuser found"
client.force_login(user)

paths = [
    "/dashboard/",
    "/inventory/",
    "/ledger/",
    "/customers/",
    "/saas-admin/",
    "/pos/",
    "/dashboard/settings/",
    "/dashboard/subscription/",
    "/dashboard/sales/",
]
cust = Customer.objects.first()
if cust:
    paths.append(f"/customers/statement/{cust.id}/")
tenant = Tenant.objects.first()
if tenant:
    paths.append(f"/saas-admin/tenants/{tenant.id}/")

failed = 0
for p in paths:
    try:
        r = client.get(p, HTTP_HOST="testserver")
        html = r.content.decode("utf-8")
        bad = re.findall(r"(TemplateSyntaxError|TemplateDoesNotExist|UndefinedError)", html)
        print(f"{r.status_code} {p} len={len(html)} bad={bad[:1]}")
        if r.status_code != 200:
            failed += 1
    except Exception as e:
        failed += 1
        print(f"ERROR {p}: {type(e).__name__}: {e}")

print("FAILED" if failed else "ALL_OK")
