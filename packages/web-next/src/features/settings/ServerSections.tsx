// Settings that need a sync server: authentication, encryption, API keys.
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { useServerUrl } from '#lib/server';

import { ApiKeysSection } from './ApiKeysSection';
import { AuthDialog } from './AuthDialog';
import { EncryptionDialog } from './EncryptionDialog';
import { Section } from './Section';
import { useLoginMethod } from './useLoginMethod';
import { useMetadataPrefs } from './useMetadataPrefs';

export function ServerSections() {
  const { t } = useTranslation();
  const { data: serverUrl } = useServerUrl();
  const navigate = useNavigate();
  const prefs = useMetadataPrefs();
  const loginMethod = useLoginMethod(!!serverUrl);
  const [encrypting, setEncrypting] = useState(false);
  const [auth, setAuth] = useState(false);
  if (!serverUrl) {
    return (
      <Section
        id="server"
        title={t('Sync server')}
        description={t(
          'This budget lives only on this device. Connect a sync server to sync between devices and to use authentication, encryption and API keys.',
        )}
        action={
          <Button
            variant="secondary"
            onClick={() => void navigate({ to: '/config-server' })}
          >
            <Trans>Set up sync server</Trans>
          </Button>
        }
      />
    );
  }
  return (
    <>
      <Section
        id="auth"
        title={t('Authentication method')}
        description={
          loginMethod === 'openid'
            ? t(
                'Users sign in with OpenID. You can switch back to a server password.',
              )
            : t(
                'The server is protected by a password. Switch to OpenID to sign in with an identity provider and enable multiple users.',
              )
        }
        action={
          <Button variant="secondary" onClick={() => setAuth(true)}>
            {loginMethod === 'openid'
              ? t('Disable OpenID')
              : t('Start using OpenID')}
          </Button>
        }
      />
      <Section
        id="encryption"
        title={t('End-to-end encryption')}
        description={
          prefs.encryptKeyId
            ? t(
                'Encryption is turned on. Your data is encrypted on the server with a key only you have.',
              )
            : t(
                'Encrypt your data before it leaves this device, so the server only ever sees encrypted data.',
              )
        }
        action={
          <Button
            variant="secondary"
            disabled={!prefs.groupId}
            onClick={() => setEncrypting(true)}
          >
            {prefs.encryptKeyId
              ? t('Generate new key')
              : t('Enable encryption')}
          </Button>
        }
      />
      {prefs.groupId && (
        <ApiKeysSection fileId={prefs.cloudFileId ?? prefs.groupId} />
      )}
      <EncryptionDialog
        opened={encrypting}
        isNewKey={!!prefs.encryptKeyId}
        onClose={() => setEncrypting(false)}
      />
      <AuthDialog
        opened={auth}
        toOpenId={loginMethod !== 'openid'}
        onClose={() => setAuth(false)}
      />
    </>
  );
}
