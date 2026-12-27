import AsyncStorage from '@react-native-async-storage/async-storage';


export async function saveItem(key: string, value: string) {
    try {
        await AsyncStorage.setItem(key, value)
    } catch (e) {
        console.error(e)
    }
}


export async function saveObject(key: string, value: any) {
    try {
        let data = JSON.stringify(value)
        await AsyncStorage.setItem(key, data)
    } catch (e) {
        console.error(e)
    }
}


export async function getItem(key: string): Promise<any> {
  try {
    return await AsyncStorage.getItem(key);
  } catch (e) {
    console.error(e);
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.error(e);
  }
}