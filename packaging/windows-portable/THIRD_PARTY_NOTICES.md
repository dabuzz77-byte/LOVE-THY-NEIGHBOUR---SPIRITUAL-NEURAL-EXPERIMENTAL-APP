# Third-party rights and dependencies

CC0 in LICENSE covers only the releasing author's original contributions. It does not override another contributor's copyright, an existing source-file notice, or a third-party license. Retain existing notices and source attribution.

- **JFreeSVG 5.0.7**: David Gilbert / Object Refinery, GPL-3.0-or-later. Upstream: https://github.com/jfree/jfreesvg . GPL text is in docs/JFreeSVG-GPL-3.0.txt; upstream source and POM are fetched by the dependency helper. A combined distribution must satisfy the applicable GPL terms; CC0 does not remove them.
- **OpenJFX 21.0.13**: JavaFX dependencies are fetched separately from Maven Central. Upstream: https://openjfx.io/ . See upstream licensing, GPL v2 with Classpath Exception, and applicable third-party notices.
- **Python packages**: installed separately from their published distributions, under their respective licenses. requirements.txt identifies the dependencies.
- **Fonts and imagery**: retained source notices and asset credit files apply. NASA imagery and geographic data have their own credits in the asset/reference catalogues. Preserve these notices.
- **Religious/literary texts, characters and music/video references**: ownership and edition-specific rights remain with their respective owners. Links do not confer permission to redistribute third-party media. No film footage, game executable or hosted-provider model weights are included.
- **Aughra reference imagery and other externally authored reference art**: treat as separately credited reference material, not CC0. Review the credited provider's terms before further redistribution or commercial publication.

The repository contains legacy local project sources. Any existing upstream notices in those sources remain in force. This preparation does not establish ownership of all third-party material or certify every dependency combination.

Public portable runtime notices

The portable release includes unmodified upstream Python and Java binaries,
Microsoft's signed WebView2 installer, and the app's tested native libraries.
The source repository lists licenses and upstream sources in THIRD_PARTY_NOTICES.md.
Corresponding upstream sources for the bundled Java graphics libraries:
JFreeSVG 5.0.7
https://repo.maven.apache.org/maven2/org/jfree/org.jfree.svg/5.0.7/org.jfree.svg-5.0.7-sources.jar
OpenJFX 21.0.13
https://github.com/openjdk/jfx
Qt and PySide 6.12.0
https://download.qt.io/official_releases/qt/
https://code.qt.io/cgit/pyside/pyside-setup.git/
The bundled libraries are external files in the runtime and vendor folders, and
can be replaced with compatible builds under their respective license terms.
