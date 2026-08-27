# Bloc Signals Generator

Extensión para VSCode que genera automáticamente los archivos base (Bloc, Event, State) para el paquete [`bloc_signals_flutter`](https://pub.dev/packages/bloc_signals_flutter) y ofrece Code Actions para envolver código con los widgets reactivos del paquete.

## Características

- **Generación de archivos** con un solo comando:
  - `<snake>_bloc.dart` — la clase `BlocSignal<Event, State>` con `initialState:` y `super(...)` listos.
  - `<snake>_event.dart` — `sealed class` para los eventos.
  - `<snake>_state.dart` — `sealed class` con un estado inicial (`<Name>Initial`) por defecto.
- **Snippets nativos para Dart** que aparecen al escribir el prefijo o desde el menú de snippets:
  - `bsbuilder` → `BlocSignalBuilder`
  - `bslistener` → `BlocSignalListener`
  - `bsconsumer` → `BlocSignalConsumer`
  - `bsselector` → `BlocSignalSelector`
  - `bsprovider` → `BlocSignalProvider`
  - `bsmultiprovider` → `MultiBlocSignalProvider`
  - `bsread` / `bswatch` / `bsselect` → extensiones de `BuildContext`
- **Code Actions con `Cmd+.` / `Ctrl+.`** (en instalaciones sin extensiones que remapeen el atajo) para envolver código seleccionado con los widgets reactivos.
- Convierte automáticamente el nombre en PascalCase al nombre en `snake_case` para archivos y carpetas.
- Estructura final dentro de la carpeta destino:

  ```
  <carpeta-elegida>/bloc/
  ├── <snake>_bloc.dart
  ├── <snake>_event.dart
  └── <snake>_state.dart
  ```

## Requisitos

- VSCode 1.85 o superior.
- Un proyecto Flutter con la dependencia `bloc_signals` (y opcionalmente `bloc_signals_flutter`) declarada en `pubspec.yaml`:

  ```yaml
  dependencies:
    flutter:
      sdk: flutter
    bloc_signals: ^1.0.0
    bloc_signals_flutter: ^1.0.0
  ```

## Uso

### Generar un nuevo Bloc

1. Abre una carpeta con tu proyecto Flutter en VSCode.
2. Click derecho sobre cualquier carpeta del explorador → **Bloc Signals: Generate Bloc (Event/State/Bloc)**.  
   También puedes invocarlo desde la paleta de comandos (`Cmd/Ctrl + Shift + P`).
3. Escribe el nombre del Bloc en **PascalCase** (por ejemplo `Counter`, `UserProfile`).
4. La extensión creará los tres archivos `.dart` listos para que añadas tus eventos y transiciones.

### Envolver código con widgets (`Cmd+.` / `Ctrl+.`)

Tienes dos formas de insertar los widgets de `bloc_signals_flutter`:

**Opción A — Snippets** (recomendado, funciona siempre):

1. Abre cualquier archivo `.dart`.
2. Escribe el prefijo del snippet (`bsbuilder`, `bslistener`, `bsconsumer`, `bsselector`, etc.).
3. Aparece un menú flotante con las opciones. Selecciona una con `Tab` o `Enter`.
4. Tabula entre los placeholders `<B>` y `<S>` (y `<R>` para Selector) para rellenarlos.
5. Si tenías texto seleccionado, queda dentro del callback (`$TM_SELECTED_TEXT`).

También puedes abrir el menú de snippets manualmente con `Cmd+Shift+P` → **"Snippets: Insert Snippet"**, o desde `Cmd+.` si tu instalación lo tiene configurado así.

**Opción B — Code Actions** (visible solo si `Cmd+.` no está remapeado):

1. **Sin selección**: coloca el cursor donde quieras insertar el widget.
2. **Con selección**: selecciona el fragmento que quieras envolver.
3. Pulsa `Cmd+.` (macOS) o `Ctrl+.` (Windows/Linux).
4. Elige una de las cuatro opciones "Wrap with...".

> **Nota**: extensiones como *Awesome Flutter Snippets* remapean `Cmd+.` para abrir su propio menú de snippets. En ese caso, usa la opción A.

## Ejemplo de generación

Entrada: `UserProfile`.

Archivos generados:

```dart
// bloc/user_profile_bloc.dart
import 'package:bloc_signals/bloc_signals.dart';
import 'user_profile_event.dart';
import 'user_profile_state.dart';

class UserProfileBloc extends BlocSignal<UserProfileEvent, UserProfileState> {
  UserProfileBloc() : super(initialState: UserProfileInitial()) {
    // on<UserProfileEvent>((event, emit) {
    //   // TODO: handle event
    // });
  }
}
```

## Ejemplo de Code Action

Seleccionas:

```dart
Text('Hola mundo')
```

Pulsa `Cmd+.` → elige **Wrap with BlocSignalBuilder**. Resultado:

```dart
BlocSignalBuilder<UserProfileBloc, UserProfileState>(
  builder: (context, state) {
    Text('Hola mundo')
  },
)
```

Después solo tienes que reemplazar `<UserProfileBloc, UserProfileState>` por los tipos reales (puedes usar la función de renombrado del IDE).

## Desarrollo

```bash
npm install
npm run compile   # compila una vez
npm run watch     # recompila al guardar
```

Pulsa `F5` en VSCode para lanzar el Extension Development Host y probar el comando.

## Empaquetado

```bash
npx vsce package
```

## Licencia

MIT.
