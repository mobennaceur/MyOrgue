"""Écrit ios/MyOrgue.xcodeproj. À relancer seulement si un fichier source est ajouté ou retiré."""
import hashlib, os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); V='1.1.0'; ID='com.mobennaceur.myorgue'
i=lambda *a: hashlib.md5('/'.join(a).encode()).hexdigest()[:24].upper()
SWIFT=['App.swift','Claviers.swift','Instrument.swift','Panneau.swift']; CPP=['bank.cpp','engine.cpp','voice.cpp']; HEAD=['bank.h','dsp.h','engine.h','theory.h','voice.h']
o=[]; w=o.append
w('// !$*UTF8*$!\n{\n\tarchiveVersion = 1;\n\tclasses = {\n\t};\n\tobjectVersion = 56;\n\tobjects = {\n')
for f in SWIFT+CPP: w(f'\t\t{i("b",f)} /* {f} in Sources */ = {{isa = PBXBuildFile; fileRef = {i("f",f)} /* {f} */; }};')
for f in ('Assets.xcassets','dist'): w(f'\t\t{i("b",f)} /* {f} in Resources */ = {{isa = PBXBuildFile; fileRef = {i("f",f)} /* {f} */; }};')
kind={'.swift':'sourcecode.swift','.cpp':'sourcecode.cpp.cpp','.h':'sourcecode.c.h'}
for f in SWIFT+['MyOrgue-Bridging-Header.h']+CPP+HEAD+['orgue.h']: w(f'\t\t{i("f",f)} /* {f} */ = {{isa = PBXFileReference; fileEncoding = 4; lastKnownFileType = {kind[os.path.splitext(f)[1]]}; path = "{f}"; sourceTree = "<group>"; }};')
w(f'\t\t{i("f","Info.plist")} /* Info.plist */ = {{isa = PBXFileReference; lastKnownFileType = text.plist.xml; path = Info.plist; sourceTree = "<group>"; }};')
w(f'\t\t{i("f","Assets.xcassets")} /* Assets.xcassets */ = {{isa = PBXFileReference; lastKnownFileType = folder.assetcatalog; path = Assets.xcassets; sourceTree = "<group>"; }};')
w(f'\t\t{i("f","dist")} /* dist */ = {{isa = PBXFileReference; lastKnownFileType = folder; name = dist; path = ../web/dist; sourceTree = SOURCE_ROOT; }};')
w(f'\t\t{i("f","app")} /* MyOrgue.app */ = {{isa = PBXFileReference; explicitFileType = wrapper.application; includeInIndex = 0; path = MyOrgue.app; sourceTree = BUILT_PRODUCTS_DIR; }};')
def group(n,kids,extra): w(f'\t\t{i("g",n)} /* {n} */ = {{\n\t\t\tisa = PBXGroup;\n\t\t\tchildren = (\n'+''.join(f'\t\t\t\t{k},\n' for k in kids)+f'\t\t\t);\n\t\t\t{extra}\n\t\t\tsourceTree = "<group>";\n\t\t}};')
group('racine',[i('g',x) for x in ('MyOrgue','Moteur','Produits')]+[i('f','dist')],'')
group('MyOrgue',[i('f',x) for x in SWIFT+['MyOrgue-Bridging-Header.h','Assets.xcassets','Info.plist']],'path = MyOrgue;')
group('Moteur',[i('g','include')]+[i('f',x) for x in CPP+HEAD],'name = Moteur;\n\t\t\tpath = ../core/src;'); group('include',[i('f','orgue.h')],'name = include;\n\t\t\tpath = ../include;'); group('Produits',[i('f','app')],'name = Produits;')
w(f'''\t\t{i("t")} /* MyOrgue */ = {{
			isa = PBXNativeTarget;
			buildConfigurationList = {i("l","t")};
			buildPhases = (
				{i("p","verif")},
				{i("p","src")},
				{i("p","fw")},
				{i("p","res")},
			);
			buildRules = (
			);
			dependencies = (
			);
			name = MyOrgue;
			productName = MyOrgue;
			productReference = {i("f","app")};
			productType = "com.apple.product-type.application";
		}};
		{i("projet")} = {{
			isa = PBXProject;
			attributes = {{
				BuildIndependentTargetsInParallel = 1;
				LastUpgradeCheck = 1600;
			}};
			buildConfigurationList = {i("l","p")};
			compatibilityVersion = "Xcode 14.0";
			developmentRegion = fr;
			hasScannedForEncodings = 0;
			knownRegions = (
				fr,
				Base,
			);
			mainGroup = {i("g","racine")};
			productRefGroup = {i("g","Produits")};
			projectDirPath = "";
			projectRoot = "";
			targets = (
				{i("t")},
			);
		}};
		{i("p","verif")} = {{
			isa = PBXShellScriptBuildPhase;
			alwaysOutOfDate = 1;
			buildActionMask = 2147483647;
			files = (
			);
			name = "Interface présente";
			runOnlyForDeploymentPostprocessing = 0;
			shellPath = /bin/sh;
			shellScript = "if [ ! -f \\"$SRCROOT/../web/dist/index.html\\" ]; then echo \\"error: l'interface manque. Dans le Terminal : cd web && npm ci && npm run build\\"; exit 1; fi\\n";
		}};
		{i("p","src")} = {{
			isa = PBXSourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
{chr(10).join(f"				{i('b',f)}," for f in SWIFT+CPP)}
			);
			runOnlyForDeploymentPostprocessing = 0;
		}};
		{i("p","fw")} = {{
			isa = PBXFrameworksBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		}};
		{i("p","res")} = {{
			isa = PBXResourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
				{i("b","Assets.xcassets")},
				{i("b","dist")},
			);
			runOnlyForDeploymentPostprocessing = 0;
		}};''')
base=dict(ALWAYS_SEARCH_USER_PATHS='NO',CLANG_CXX_LANGUAGE_STANDARD='"c++17"',CLANG_ENABLE_MODULES='YES',CLANG_ENABLE_OBJC_ARC='YES',COPY_PHASE_STRIP='NO',ENABLE_USER_SCRIPT_SANDBOXING='NO',GCC_CXX_EXCEPTIONS='NO' if False else None,GCC_ENABLE_CPP_EXCEPTIONS='NO',GCC_ENABLE_CPP_RTTI='NO',GCC_NO_COMMON_BLOCKS='YES',HEADER_SEARCH_PATHS='"$(SRCROOT)/../core/include"',IPHONEOS_DEPLOYMENT_TARGET='16.0',SDKROOT='iphoneos',SWIFT_VERSION='5.0',GCC_OPTIMIZATION_LEVEL='3',GCC_FAST_MATH='YES',CLANG_WARN_DOCUMENTATION_COMMENTS='NO')
cfg={('p','Debug'):{**base,'DEBUG_INFORMATION_FORMAT':'dwarf','ENABLE_TESTABILITY':'YES','ONLY_ACTIVE_ARCH':'YES','SWIFT_ACTIVE_COMPILATION_CONDITIONS':'DEBUG','SWIFT_OPTIMIZATION_LEVEL':'"-Onone"'},('p','Release'):{**base,'DEBUG_INFORMATION_FORMAT':'"dwarf-with-dsym"','SWIFT_COMPILATION_MODE':'wholemodule','VALIDATE_PRODUCT':'YES'}}
t=dict(ASSETCATALOG_COMPILER_APPICON_NAME='AppIcon',ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME='AccentColor',CODE_SIGN_STYLE='Automatic',CURRENT_PROJECT_VERSION='1',GENERATE_INFOPLIST_FILE='NO',INFOPLIST_FILE='MyOrgue/Info.plist',LD_RUNPATH_SEARCH_PATHS='"$(inherited) @executable_path/Frameworks"',MARKETING_VERSION=V,OTHER_LDFLAGS='"-lc++"',PRODUCT_BUNDLE_IDENTIFIER=ID,PRODUCT_NAME='"$(TARGET_NAME)"',SUPPORTED_PLATFORMS='"iphoneos iphonesimulator"',SWIFT_OBJC_BRIDGING_HEADER='"MyOrgue/MyOrgue-Bridging-Header.h"',TARGETED_DEVICE_FAMILY='"1,2"')
cfg[('t','Debug')]=t; cfg[('t','Release')]=t
for (a,n),d in cfg.items(): w(f'\t\t{i("c",a,n)} /* {n} */ = {{\n\t\t\tisa = XCBuildConfiguration;\n\t\t\tbuildSettings = {{\n'+''.join(f'\t\t\t\t{k} = {v};\n' for k,v in sorted(d.items()) if v is not None)+f'\t\t\t}};\n\t\t\tname = {n};\n\t\t}};')
for a in 'pt': w(f'\t\t{i("l",a)} = {{\n\t\t\tisa = XCConfigurationList;\n\t\t\tbuildConfigurations = (\n\t\t\t\t{i("c",a,"Debug")},\n\t\t\t\t{i("c",a,"Release")},\n\t\t\t);\n\t\t\tdefaultConfigurationIsVisible = 0;\n\t\t\tdefaultConfigurationName = Release;\n\t\t}};')
w(f'\t}};\n\trootObject = {i("projet")};\n}}')
P=os.path.join(R,'ios/MyOrgue.xcodeproj'); os.makedirs(P+'/xcshareddata/xcschemes',exist_ok=True); open(P+'/project.pbxproj','w').write('\n'.join(o)+'\n')
ref=f'<BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{i("t")}" BuildableName="MyOrgue.app" BlueprintName="MyOrgue" ReferencedContainer="container:MyOrgue.xcodeproj"></BuildableReference>'
open(P+'/xcshareddata/xcschemes/MyOrgue.xcscheme','w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion="1600" version="1.7">
  <BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES"><BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="YES" buildForArchiving="YES" buildForAnalyzing="YES">{ref}</BuildActionEntry></BuildActionEntries></BuildAction>
  <LaunchAction buildConfiguration="Release" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.DebuggerFoundation.Launcher.LLDB" launchStyle="0" useCustomWorkingDirectory="NO" ignoresPersistentStateOnLaunch="NO" debugDocumentVersioning="YES" debugServiceExtension="internal" allowLocationSimulation="YES"><BuildableProductRunnable runnableDebuggingMode="0">{ref}</BuildableProductRunnable></LaunchAction>
  <ProfileAction buildConfiguration="Release" shouldUseLaunchSchemeArgsEnv="YES" savedToolIdentifier="" useCustomWorkingDirectory="NO" debugDocumentVersioning="YES"><BuildableProductRunnable runnableDebuggingMode="0">{ref}</BuildableProductRunnable></ProfileAction>
  <AnalyzeAction buildConfiguration="Debug"></AnalyzeAction>
  <ArchiveAction buildConfiguration="Release" revealArchiveInOrganizer="YES"></ArchiveAction>
</Scheme>
''')
print('ios/MyOrgue.xcodeproj écrit')
