# Package Addresses

Mainnet deployment of 2026-12-16.

{% hint style="info" %}
**Call the latest package ID, but use the original package ID in type names and event filters.** Core was upgraded after publish, so its two IDs differ. For packages that were never upgraded, both are the same.
{% endhint %}

### Packages

| Package | Address |
| --- | --- |
| `scallop_library` | `0xaba234775fb161cbb46640335385e5277c09c5a23e8f10045e4e7f59ab32ead1` |
| `scallop_perp_base` | `0xb1e85d680af8ec0cecdf754ba7bb897ec81d8f556e7fdef459e35e7caf402bc2` |
| `scallop_perp` (core), call this | `0xb5e2f162bd9846465cdae27806305bd537423ac36593e7f6c7c97d5214c66a3d` |
| `scallop_perp` (core), original, for types and events | `0xdd2794f696b4ee8616b8787c1ed2ef1d42c0efde912dc30cbae8a90fa25fc50a` |
| `scallop_perp_rewards` | `0x583002c97a6c5331ab872ee7087d9f151f178738a723f66787784749f35bf45c` |
| `scallop_perp_vesca_link` | `0x9654edfb97e756d67dd56994e2b793b7f3a5fcf499071254dffeb2e4a70a781b` |
| `scallop_perp_splp` | `0xe3685d4bb1de4a27c119603d6655fc005d6286a1b25766b1a24f00cde75fd24f` |

### Coin and label types

| Name | Type |
| --- | --- |
| SPLP | `0xe3685d4bb1de4a27c119603d6655fc005d6286a1b25766b1a24f00cde75fd24f::splp::SPLP` |
| USDC | `0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` |
| NVDAX | `0xb4269c8b9b02896b235f9624c5939dd0d1e70c868a1c58c533546ce05d666afa::stocks::NVDAX` |
| SPCXX | `0xb4269c8b9b02896b235f9624c5939dd0d1e70c868a1c58c533546ce05d666afa::stocks::SPCXX` |
| ANTX | `0x4bd7c06ec5005e9ec6e33c3752d7d2ce7b4e9f406e5a566d516e7ccec5704a80::stocks::ANTX` |
| veSCA key | `0xcfe2d87aa5712b67cad2732edb6a2201bfdf592377e5c0968b7cb02099bd8e21::ve_sca::VeScaKey` |

SUI, BTC, ETH and XAUM use the same coin types as Scallop Lend.

### Shared objects

| Object | ID |
| --- | --- |
| `Version` (base) | `0x36802c64d8728907d86401968940c9249d69c5974783a9b6e5251b8337862ca7` |
| Rewards `Version` | `0x91dd189beb32802d66689b48cf15642fa4b7e8bb0f9c93a8f373f29cdf1352e2` |
| `MarketRegistry` | `0xf202e90a4d538762eb13bbe886ad668c7353a31cb7969462a2451dd6b61c168a` |
| `PoolRegistry` | `0xd123c1a5ffd6ec001535c1b6ee76ac58412200d41de8dfaf8272007509ece061` |
| Treasury caps | `0xc9d6dc1a53db4756440958891120904681ec1d62cc7a3b81bc2bd4dc6c754346` |
| Insurance fund | `0xa2eda76b5fe978a3f15c0b8327bb354666ce64dbba2bfbd65c4e70a7ef0e4df6` |
| Profit vault | `0x6cffb3a162ea8c2e6f60f881f39a4aab9073c9cc8b34851aa118cb519da078cc` |
| Lock vault | `0x4ad6d5f5a4f45850e32050f8f0887b9c3e4efc218e4d27a30e42baec729c2546` |
| Fee discount table | `0xb54373b694c47837c0c70e7bbfcbf878798d0fbfd36d140a6aaac2c27c8dacf6` |
| veSCA registry | `0x7cef478b179eb94720d8fc243c276de8ecca87015e43302d0421ac67915b643b` |
| Revenue vault | `0x3bd40536b3dafef5310315a331f38723eda2558f4cc258c03680c173d300d12b` |
| Cap revocation registry | `0x828bcbd17ebe5a939cfebd66216808bcc9f195f925d2d79e8945f4de706877c1` |
| Keeper registry | `0xb6af4efc089c5778407fcad04e2afeff01d82356a6d76191e69e7593b8b41105` |
| Competition config | `0xe1823f57cd9e4ea2b5711f974cafa28a54e34fa31fa7c4c0d302049d7a8ff73e` |
| Library ecosystem `Version` | `0x35bad0c88c974f5cdecd3879021786f6e6a806a2693b7247d03812bf7fd307d5` |
| Leaderboard registry | `0x7639e832aba67f44ebb7fd5e512ac037d01099703fe49bd142ff1260525f3104` |
| veSCA link registry | `0x7e70922b954b7b447fa94921ef442e38e97cf52002ca3b57a484f2519707f7b4` |
| Scallop X Oracle | `0x93d5bf0936b71eb27255941e532fac33b5a5c7759e377b4923af0a1359ad494f` |

### Markets

Market index `0` and pool index `0` hold all seven markets, backed by USDC.

| Market | Price guard |
| --- | --- |
| SUI | `0x96039b1771bd089e3f15e9b958624edca3a2106478f6df8d24ef5934a3711969` |
| NVDAX | `0x02e6704493c80b7fa339247645ccd1f0ad676ceb7ea431260784f24df28ad9cc` |
| SPCXX | `0x5826aac9586074474fb434273b09ebcb0ebe824f336ba8314e37adccf5d43df4` |
| BTC | `0x91e912eb04c52014e582be2f4122a6afa01eb97c05f6d37d12ef78d91f0b7b26` |
| ETH | `0x97ab0d73876202c5db47bea8f0f6d7130f9517584fba1af73dd931ce8d48f999` |
| XAUM | `0x3fb858009881fa66ef892d835d19d1d1597d5912782f690f596fa2a731caf4fd` |
| ANTX | `0xf791427b7c419af5ae518677d409f11e4f757af262dcde7cb56e973e084a6af7` |

### Upgrades

| Version | Package | Date | Change |
| --- | --- | --- | --- |
| 1 | `0xdd2794f6…fc50a` | 2026-12-16 | First publish |
| 2 | `0xbdf28b86…c844f6` | 2026-12-17 | Liquidation fee raised to 5% of notional |
| 3 | `0xb5e2f162…c66a3d` | 2026-12-17 | Liquidation fee becomes a per-market setting (5% on all markets) |
