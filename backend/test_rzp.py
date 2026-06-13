import razorpay

key_ids = [
    "rzp_test_T0i0QNCmu4J92O",
    "rzp_test_T0i0QNCmu4J920",
    "rzp_test_TOiOQNCmu4J92O",
    "rzp_test_TOiOQNCmu4J920",
]

key_secrets = [
    "hKOmgsYR2velWbEEydB8GLtl",
    "hK0mgsYR2velWbEEydB8GLtl",
    "hKOmgsYR2veIWbEEydB8GLtl",  # Capital I instead of l
    "hKOmgsYR2ve1WbEEydB8GLt1",
    "hKOmgsYR2veIWbEEydB8GLtI",
]

import itertools
for kid, ksec in itertools.product(key_ids, key_secrets):
    try:
        client = razorpay.Client(auth=(kid, ksec))
        res = client.order.create(dict(amount=100, currency='INR', receipt='test_123', payment_capture=1))
        print("SUCCESS!")
        print("KEY_ID:", kid)
        print("KEY_SECRET:", ksec)
        break
    except Exception as e:
        pass
else:
    print("All failed.")
