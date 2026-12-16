from test_password_reset_sessions import ApiClient


def main():
    print('BizOS Refresh CSRF Isolation Test')
    client = ApiClient('BizOS-CSRF-Isolation')
    if client.has_refresh_cookie():
        raise SystemExit('Unexpected refresh cookie')
    status, body = client.refresh()
    print('HTTP Status:', status)
    print('Code:', body.get('code'))
    print('Message:', body.get('message'))
    passed = status == 401 and body.get('code') == 'INVALID_REFRESH_TOKEN'
    print('Final result:', 'PASS' if passed else 'FAIL')
    raise SystemExit(0 if passed else 1)


if __name__ == '__main__':
    main()