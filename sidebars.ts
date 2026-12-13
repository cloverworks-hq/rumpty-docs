import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import apiSidebar from './src/api/sidebar.json';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    {
      type: 'category',
      label: 'Get started',
      collapsed: false,
      collapsible: false,
      items: [
        {type: 'link', label: 'Overview', href: '/'},
        'getting-started/introduction',
        'getting-started/account-setup',
        'getting-started/workspaces',
        'getting-started/quick-start',
      ],
    },
    {
      type: 'category',
      label: 'Compute',
      collapsed: false,
      collapsible: false,
      items: [
        {
          type: 'category',
          label: 'Virtual Machines',
          items: [
            'virtual-machines/introduction',
            'virtual-machines/create-a-vm',
            'virtual-machines/connecting',
            'virtual-machines/desktop',
            'virtual-machines/plans',
            'virtual-machines/metrics',
            'virtual-machines/snapshots',
            'virtual-machines/firewall',
            'virtual-machines/settings',
            'virtual-machines/deploy',
          ],
        },
        {
          type: 'category',
          label: 'Deployments',
          items: [
            'deployments/introduction',
            'deployments/create-a-deployment',
            'deployments/github-deploy',
            'deployments/deploy-from-a-folder',
            'deployments/rumpty-toml',
            'deployments/ports',
            'deployments/scaling',
            'deployments/persistent-storage',
          ],
        },
        {
          type: 'category',
          label: 'One-Click Apps',
          items: [
            'one-click-apps/introduction',
          ],
        },
        {
          type: 'category',
          label: 'Kubernetes',
          items: [
            'kubernetes/introduction',
            'kubernetes/create-a-cluster',
            'kubernetes/connecting',
            'kubernetes/storage',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Storage & Data',
      collapsed: false,
      collapsible: false,
      items: [
        {
          type: 'category',
          label: 'Volumes',
          items: [
            'volumes/introduction',
            'volumes/create-a-volume',
            'volumes/attach-and-mount',
          ],
        },
        {
          type: 'category',
          label: 'Buckets',
          items: [
            'buckets/introduction',
            'buckets/create-a-bucket',
            'buckets/uploading',
            'buckets/access-keys-and-s3',
          ],
        },
        {
          type: 'category',
          label: 'Databases',
          items: [
            'databases/introduction',
            'databases/create-a-database',
            'databases/connecting',
            'databases/postgres-extensions',
            'databases/backups',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Networking',
      collapsed: false,
      collapsible: false,
      items: [
        'networking/private-networking',
        'networking/load-balancers',
        {
          type: 'category',
          label: 'Firewall Policies',
          items: [
            'firewall-policies/introduction',
            'firewall-policies/create-a-policy',
            'firewall-policies/allow-rules',
            'firewall-policies/attaching',
            'networking/outbound-email',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Tools',
      collapsed: false,
      collapsible: false,
      items: [
        'mcp/introduction',
        {
          type: 'category',
          label: 'CLI',
          items: [
            'cli/introduction',
            'cli/login',
            'cli/workspaces',
            'cli/ssh',
            'cli/port-forward',
            'cli/copy',
            'cli/exec',
            'cli/vm',
            'cli/deployments',
            'cli/databases',
            'cli/buckets',
            'cli/volumes',
            'cli/firewalls',
            'cli/load-balancer',
            'cli/expose',
            'cli/sync',
            'cli/billing',
            'cli/audit-and-operations',
            'cli/mcp',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Account',
      collapsed: false,
      collapsible: false,
      items: [
        'billing/introduction',
        'billing/saved-cards',
        'billing/uptime-and-credits',
        'audit-logs/introduction',
        {
          type: 'category',
          label: 'Settings',
          items: [
            'settings/introduction',
            'settings/account',
            'settings/workspaces',
            'settings/integrations',
            'settings/ssh-keys',
            'settings/api-keys',
          ],
        },
      ],
    },
  ],
  apiSidebar: apiSidebar as SidebarsConfig[string],
};

export default sidebars;
