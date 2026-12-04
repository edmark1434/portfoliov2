export type LabFilter =
  | 'All Labs'
  | 'Networking'
  | 'Linux'
  | 'Systems'
  | 'Security'

export type LabDiagramLayer = {
  label: string
  nodes: string[]
}

export type LabTroubleshootingItem = {
  issue: string
  resolution: string
}

export type LabEvidence = {
  caption: string
  image: string
  imageAlt: string
}

export type Lab = {
  id: string
  number: string
  groupLabel: string
  title: string
  filters: Exclude<LabFilter, 'All Labs'>[]
  highlights: string[]
  summary: string
  status: string
  objective: string
  environment: {
    operatingSystems: string[]
    virtualMachines: string[]
    tools: string[]
  }
  diagram: {
    summary: string
    layers: LabDiagramLayer[]
  }
  procedure: string[]
  configuration: {
    label: string
    snippet: string
  }
  testing: string[]
  results: string[]
  troubleshooting: LabTroubleshootingItem[]
  lessonsLearned: string[]
  evidence: LabEvidence[]
}

export const currentlyLearning = [
  { index: '01', topic: 'Linux', detail: 'Systemd services, permissions, networking, and shell scripting.' },
  { index: '02', topic: 'Networking', detail: 'VLANs, routing protocols, DNS/DHCP, and packet-level debugging.' },
  { index: '03', topic: 'Cloud', detail: 'Core compute, IAM, virtual networks, and deployment fundamentals.' },
  { index: '04', topic: 'Infrastructure', detail: 'Containers, reverse proxies, backups, and reproducible lab builds.' },
  { index: '05', topic: 'Security', detail: 'Log analysis, host hardening, and introductory SIEM detection.' },
]

export const labs: Lab[] = [
  {
    id: 'vlan-routing-lab',
    number: '01',
    groupLabel: 'Networking Lab',
    title: 'VLAN & Routing Lab',
    filters: ['Networking'],
    highlights: ['Topology', 'Configuration', 'Testing', 'Results'],
    summary:
      'Segmented a simulated office LAN into separate VLANs with 802.1Q trunking and router-on-a-stick inter-VLAN routing.',
    status: 'Lab Template · Replace with your captured configs & screenshots',
    objective:
      'Design and verify a segmented multi-VLAN network where workstations in separate departments are isolated at Layer 2 while communicating reliably through a router at Layer 3.',
    environment: {
      operatingSystems: ['Cisco IOS (Simulated)', 'End-host simulated PCs'],
      virtualMachines: ['Simulated topology (no local VMs required)'],
      tools: ['Cisco Packet Tracer', 'IPv4 CIDR / VLSM Worksheet', 'CLI (ping, tracert, show commands)'],
    },
    diagram: {
      summary: 'Router-on-a-stick topology connecting a Layer 2 switch across an 802.1Q trunk to three department VLANs.',
      layers: [
        { label: 'Layer 3 Gateway', nodes: ['Router R1 (Subinterfaces G0/0.10, G0/0.20, G0/0.30)'] },
        { label: 'Layer 2 Switching', nodes: ['Switch SW1 (802.1Q Trunk + Access Ports)'] },
        { label: 'Segmented VLANs', nodes: ['VLAN 10 · Admin', 'VLAN 20 · Staff', 'VLAN 30 · Servers'] },
      ],
    },
    procedure: [
      'Planned the IPv4 subnetting table and default gateway addresses for VLAN 10, VLAN 20, and VLAN 30.',
      'Created the VLANs on Switch SW1 and assigned access ports to each department.',
      'Configured the uplink interface between SW1 and Router R1 as an 802.1Q trunk.',
      'Created router subinterfaces with matching dot1Q encapsulation and gateway IPs.',
      'Assigned static IPv4 addresses and gateways to test hosts and verified reachability.',
    ],
    configuration: {
      label: 'Example Router Subinterface Config (Cisco IOS)',
      snippet: `interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
!
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
!
interface GigabitEthernet0/0
 no shutdown`,
    },
    testing: [
      'Ran `show vlan brief` and `show interfaces trunk` on SW1 to confirm port and trunk assignments.',
      'Ran `show ip interface brief` and `show ip route` on R1 to verify connected subnets.',
      'Tested intra-VLAN and inter-VLAN connectivity using `ping` and `tracert` across hosts.',
    ],
    results: [
      'Hosts within the same VLAN communicated directly at Layer 2.',
      'Inter-VLAN pings succeeded via Router R1 subinterfaces with expected gateway hops.',
      'Unassigned switch ports remained isolated from active department subnets.',
    ],
    troubleshooting: [
      {
        issue: 'Inter-VLAN ping failed even though local gateway pings worked.',
        resolution:
          'Checked `show interfaces trunk` and found the switch uplink was still in access mode; switching it to `switchport mode trunk` resolved routing immediately.',
      },
    ],
    lessonsLearned: [
      'Verifying VLAN IDs, subnet masks, and default gateways on paper first prevents most routing errors.',
      'Layer-by-layer testing (physical link → trunk → gateway → cross-subnet) isolates faults quickly.',
    ],
    evidence: [
      {
        caption: 'Topology diagram placeholder — replace with your Packet Tracer screenshot.',
        image: '/art/project-three.svg',
        imageAlt: 'Placeholder network topology visual for VLAN and Routing Lab.',
      },
    ],
  },
  {
    id: 'windows-linux-administration',
    number: '02',
    groupLabel: 'System Administration',
    title: 'Windows / Linux Administration',
    filters: ['Linux', 'Systems'],
    highlights: ['Users', 'Permissions', 'Services', 'Troubleshooting'],
    summary:
      'Practiced user lifecycle management, file permissions, service inspection, and workstation troubleshooting across Windows and Linux VMs.',
    status: 'Lab Template · Replace with your own terminal & VM screenshots',
    objective:
      'Build practical day-to-day system administration fluency covering user accounts, least-privilege file permissions, background services, and diagnosing common OS issues.',
    environment: {
      operatingSystems: ['Ubuntu Server / Desktop', 'Windows 10 / 11'],
      virtualMachines: ['2 local VMs (1 Linux host, 1 Windows workstation)'],
      tools: ['VirtualBox / VMware', 'Bash / systemd', 'PowerShell / Event Viewer'],
    },
    diagram: {
      summary: 'Isolated host-only virtual lab with a Linux server VM and Windows workstation VM for administration exercises.',
      layers: [
        { label: 'Host Machine', nodes: ['Hypervisor (Host-Only / NAT Lab Network)'] },
        { label: 'Guest VMs', nodes: ['Linux Server VM (SSH, Users, Services)', 'Windows VM (Users, Permissions, Diagnostics)'] },
      ],
    },
    procedure: [
      'Provisioned fresh Linux and Windows VMs with clean snapshots before making changes.',
      'Created role-based user accounts and groups, enforcing least-privilege folder permissions.',
      'Managed and inspected system services (`systemctl`, Windows Services) and verified startup behavior.',
      'Simulated misconfigured permissions and stopped services to practice methodical diagnosis.',
    ],
    configuration: {
      label: 'Example Linux User & Permission Setup',
      snippet: `sudo groupadd support-team
sudo useradd -m -s /bin/bash -G support-team intern01
sudo mkdir -p /srv/shared-docs
sudo chown root:support-team /srv/shared-docs
sudo chmod 2770 /srv/shared-docs
systemctl status ssh --no-pager`,
    },
    testing: [
      'Switched to the test user account to confirm group read/write access and verify unauthorized users were denied.',
      'Restarted a managed service and inspected `journalctl -u <service>` for clean startup entries.',
      'Verified Windows user permissions and Event Viewer logs after simulated service failures.',
    ],
    results: [
      'Group-owned shared directories inherited permissions cleanly via the setgid bit (`2770`).',
      'Service failures were identified from logs and restored without rebooting the host.',
    ],
    troubleshooting: [
      {
        issue: 'Newly added group member still received Permission Denied on the shared directory.',
        resolution:
          'Verified with `id` that the active shell session had not reloaded group memberships; starting a fresh login session applied the new group access.',
      },
    ],
    lessonsLearned: [
      'Always take a VM snapshot before testing invasive system changes so rollbacks stay fast.',
      'Checking exact effective permissions (`ls -ld`, `id`) and service logs beats guessing.',
    ],
    evidence: [
      {
        caption: 'System administration lab placeholder — replace with your terminal or VM screenshot.',
        image: '/art/project-two.svg',
        imageAlt: 'Placeholder visual for Windows and Linux Administration Lab.',
      },
    ],
  },
  {
    id: 'log-monitoring-siem-lab',
    number: '03',
    groupLabel: 'Security & Monitoring',
    title: 'Log Monitoring / SIEM Lab',
    filters: ['Security', 'Linux'],
    highlights: ['Virtual machines', 'Logs', 'Detection', 'Analysis'],
    summary:
      'Collected authentication and system logs from a virtual lab host to practice spotting failed logins, service anomalies, and basic SIEM alert triage.',
    status: 'Lab Template · Replace with your real lab captures when completed',
    objective:
      'Understand how Linux and Windows endpoints generate security-relevant logs, forward them to a central collector, and inspect suspicious authentication patterns.',
    environment: {
      operatingSystems: ['Ubuntu Linux (Monitored Host)', 'Monitoring / SIEM VM'],
      virtualMachines: ['2 isolated VMs on an internal lab network'],
      tools: ['VirtualBox / VMware', 'journalctl / auth.log', 'Introductory SIEM / Log Collector'],
    },
    diagram: {
      summary: 'Isolated security lab forwarding endpoint authentication and system logs to a central monitoring VM.',
      layers: [
        { label: 'Monitored Endpoint', nodes: ['Linux VM (SSH / System Logs)', 'Log Shipping Agent'] },
        { label: 'Central Monitoring', nodes: ['Log Collector / SIEM Dashboard', 'Alert Triage & Queries'] },
      ],
    },
    procedure: [
      'Built an isolated two-VM internal network so lab traffic stayed contained.',
      'Verified baseline authentication and system logs on the monitored Linux endpoint.',
      'Configured log forwarding to the monitoring VM and confirmed incoming events.',
      'Generated controlled failed-login events to observe how they appear in raw logs and dashboards.',
    ],
    configuration: {
      label: 'Example Log Inspection Commands (Linux)',
      snippet: `# Inspect recent SSH authentication attempts
sudo journalctl -u ssh -n 30 --no-pager

# Filter failed password entries in auth.log
sudo grep "Failed password" /var/log/auth.log | tail -n 15`,
    },
    testing: [
      'Triggered controlled invalid SSH login attempts from a test lab VM.',
      'Confirmed timestamps, source IPs, and usernames appeared in both local logs and the monitoring view.',
    ],
    results: [
      'Repeated failed authentication attempts were clearly distinguishable from normal baseline log activity.',
      'Documented a simple triage checklist for reviewing source IP, target account, and time window.',
    ],
    troubleshooting: [
      {
        issue: 'Forwarded events were not showing up in the monitoring VM.',
        resolution:
          'Checked host firewall rules and verified the collector listening port with `ss -tulnp`; allowing the internal lab subnet fixed ingestion.',
      },
    ],
    lessonsLearned: [
      'You cannot recognize anomalous logs without first knowing what normal system noise looks like.',
      'Time synchronization across VMs is critical when correlating events during an investigation.',
    ],
    evidence: [
      {
        caption: 'Log monitoring placeholder — replace with your actual log/SIEM capture.',
        image: '/art/project-one.svg',
        imageAlt: 'Placeholder visual for Log Monitoring and SIEM Lab.',
      },
    ],
  },
]

export function getLabById(id: string | undefined): Lab | undefined {
  if (!id) return undefined
  return labs.find((lab) => lab.id === id)
}
