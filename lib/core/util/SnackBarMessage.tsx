import {Snackbar} from "react-native-snackbar";


export function showNotification(message:string){
    Snackbar.show({
        text:  message,
        duration: Snackbar.LENGTH_SHORT,

    });
}

